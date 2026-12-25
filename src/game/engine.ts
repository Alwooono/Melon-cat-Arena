import { soundEngine } from './audio';
import {
  ALL_BOSS_IDS,
  ARCHITECT_ITEM_MAP,
  ARCHITECT_ITEMS,
  ARCHITECT_UPGRADE_POOL,
  ARENA_CONFIGS,
  ARENA_PADDING,
  BLOB_MADNESS_WAVES,
  BOSS_ARCHETYPE_MAP,
  BOSS_RUSH_ORDER,
  BOSS_RUSH_WAVES,
  BREWSTER_POTION_IDS,
  CHARACTER_MAP,
  DANGER_MAP,
  FUN_ABILITIES,
  FUN_ABILITY_MAP,
  GLOBAL_PLAYER_DMG_MULT,
  GRAVEYARD_WAVES,
  GYM_WAVES,
  ITEM_MAP,
  JUNKYARD_WAVES,
  MAX_WAVES,
  MIRROR_ARENA_WAVES,
  PLAYER_BINDINGS,
  PLAYER_IMAGE_SRC,
  SHOP_BAN_LIMIT,
  VS_BANNED_LEVEL_STATS,
  VS_MAX_ROUNDS,
  getBossRushReward,
  getGymMuscleBonuses,
  getGymMuscleStage,
  getNecroGhostTitle,
  getNecroMasteryLv,
  getNecroSkeletonTitle,
  getNecroSummonCap,
  getNecroSummonCost,
  getNecroSummonScale,
  getPlayerBinding,
  getShopInflationMult,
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
  recordWinBadgeForPlayers,
  resetSaveData,
  switchActiveSaveSlot,
} from './storage';
import {
  ArchitectItemId,
  ArchitectStatKey,
  ArchitectTurretState,
  ArenaObstacle,
  ArenaShape,
  BossArchetypeId,
  CharacterDef,
  CharacterId,
  DangerLevel,
  FunAbilityId,
  GameMode,
  GamePhase,
  HudSnapshot,
  LobbyConfig,
  OwnedWeapon,
  PlayerHudSnapshot,
  PlayerSlotIndex,
  PlayerStats,
  SaveData,
  SavedRunState,
  SaveSlotIndex,
  ShopOffer,
  StatKey,
  StructureId,
  UnlockEvent,
  UpgradeChoice,
  VsMatchFormat,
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
  // Mirror Arena exclusive Glass enemies
  | 'shard_imp'
  | 'prism_stalker'
  | 'mirror_orb'
  | 'glass_brute'
  | 'splitter_pane'
  | 'mini_shard'
  // The Junkyard exclusive Gear & Electronic enemies
  | 'sawgear'
  | 'microwave_zapper'
  | 'vacuum_pulser'
  | 'battery_bomb'
  | 'scrap_golem'
  // The Gym exclusive enemies
  | 'dumbbell_brute'
  | 'kettlebell_hopper'
  | 'protein_slime'
  | 'treadmill_sprinter'
  | 'yoga_ball_bouncer'
  | 'elite'
  | 'boss';

interface PhantasmIllusion {
  ownerSlot: PlayerSlotIndex;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  life: number;
  maxLife: number;
  walkAnim: number;
  facing: number;
  vsTeam?: number;
}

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
  // Old Mech / Prism Sovereign extra state
  bossJumpTimer?: number;
  bossJumpHeight?: number;
  bossJumpTargetX?: number;
  bossJumpTargetY?: number;
  bossGrabTimer?: number;
  bossGrabSlot?: PlayerSlotIndex | -1;
  bossArmRecoil?: number;
  // Big Al defensive shield aura
  bossShieldTimer?: number;
  // Trickster Confusion debuff
  confusedTimer?: number;
  confuseDirAngle?: number;
  confuseStepTimer?: number;
  // Turn 10: Unified boss archetype (Boss Rush & Final Melon morphs) + Chrono-Rind state
  bossArchetypeId?: BossArchetypeId;
  chronoPhase?: number;
  chronoPhaseTimer?: number;
  chronoEchoTimer?: number;
  // Boss 3-Phase Escalation (100% / 66% / 33% HP)
  bossPhase?: 1 | 2 | 3;
  bossPhaseFlash?: number;
  bossAfterimages?: Array<{ x: number; y: number; alpha: number }>;
  bossBaseSpeed?: number;
  // Fuel & enhanced burning state
  fueledTimer?: number;
  fueledOwnerSlot?: PlayerSlotIndex | -1;
  burnTickAccum?: number;
  burnIsDouble?: boolean;
  burnSpreadGen?: 0 | 1;
  armorShred?: number;
  // Realm & Necromancer statuses
  cursedTimer?: number;
  cursedOwnerSlot?: PlayerSlotIndex | -1;
  starMarkedTimer?: number;
  starMarkedOwnerSlot?: PlayerSlotIndex | -1;
  slaggedTimer?: number;
  slaggedOwnerSlot?: PlayerSlotIndex | -1;
  sporedTimer?: number;
  sporedOwnerSlot?: PlayerSlotIndex | -1;
  reactionCooldown?: number;
  sporeTickAccum?: number;
  soulBoundTimer?: number;
  soulBoundOwnerSlot?: PlayerSlotIndex | -1;
  witherTimer?: number;
  witherAmount?: number;
  witherSourceSlot?: PlayerSlotIndex | -1;
}

interface RealmSummon {
  id: number;
  kind: 'spectral_ghost' | 'skeleton_warrior' | 'mushroom_turret';
  ownerSlot: PlayerSlotIndex;
  tier: WeaponTier;
  necroFamily?: 'skull' | 'scythe';
  evolutionLv?: 1 | 2 | 3 | 4 | 5 | 6;
  shriekTimer?: number;
  leapTimer?: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  damage: number;
  range: number;
  life: number;
  maxLife: number;
  attackTimer: number;
  attackCooldown: number;
  angle: number;
  phaseOffset: number;
  hitFlash?: number;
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
  isFireTrail?: boolean;
  isBlueFire?: boolean;
  isAcidPool?: boolean;
  isFuelPool?: boolean;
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
  swingDir?: number;
  tier?: WeaponTier;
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
  cardSuit?: number;
  hitPlayerSlots?: Set<number>;
  fromFunAbility?: boolean;
  isFireFlame?: boolean;
  isFuelPour?: boolean;
  isPotion?: boolean;
  brewMode?: number;
  hitIllusionIndices?: Set<number>;
  weaponTier?: WeaponTier;
  refracted?: boolean;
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
  weaponId?: WeaponId;
  tier?: WeaponTier;
  swingDir?: number;
  isEcho?: boolean;
  isMechPunch?: boolean;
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
  // Hypersonic fire trail
  fireTrailTimer?: number;
  lastFireX?: number;
  lastFireY?: number;
  // The New Mech progressive evolutions
  mechStage?: 1 | 2 | 3 | 4;
  mechPunchTimer?: number;
  mechPunchAnim?: number;
  mechLeftGunTimer?: number;
  skyFlightReady?: boolean;
  skyFlightTimer?: number;
  skyFlightBombTimer?: number;
  // Grab/throw interaction from The Old Mech
  grabbedTimer?: number;
  thrownVx?: number;
  thrownVy?: number;
  thrownTimer?: number;
  // Per-player independent economy & leveling (no shared bank in multiplayer)
  seeds: number;
  bagSeeds: number;
  level: number;
  xp: number;
  xpToNext: number;
  // Gym Bro Cat progressive muscle state
  gymMuscleStage?: number;
  gymSmashTriggered?: boolean;
  // Dynamic right-arm aim angle for The New Mech
  mechRightArmAngle?: number;
  // Turn 9: bans, VS mode, Carnival Fun Shop
  bannedIds: string[];
  funAbilityId: FunAbilityId | null;
  vsTeam: number;
  vsRoundWins: number;
  vsDraftLevelsRemaining: number;
  vsWeaponChoices: WeaponId[];
  vsPickedWeapon: boolean;
  vsFunShopOffers: FunAbilityId[];
  vsFunShopPicked: boolean;
  vsIsRoundWinner: boolean;
  vsReady: boolean;
  frozenTimer?: number;
  confusedTimer?: number;
  confuseDirAngle?: number;
  confuseStepTimer?: number;
  // Turn 10: The Final Melon Boss Transformation (17.5s, 1x per wave, full heals on revert)
  morphBossId?: BossArchetypeId | null;
  morphTimer?: number;
  morphDuration?: number;
  morphUsedThisWave?: boolean;
  morphPreMaxHp?: number;
  morphPreRadius?: number;
  morphPreScale?: number;
  morphAttackTimer?: number;
  morphMoveIdx?: number;
  morphLaserTimer?: number;
  morphLaserAngle?: number;
  // Fuel Technician / Forest Burner / Brewster / New Mech extras
  fueledTimer?: number;
  fueledOwnerSlot?: PlayerSlotIndex | -1;
  burnTimer?: number;
  burnDps?: number;
  burnTickAccum?: number;
  burnIsDouble?: boolean;
  burnOwnerSlot?: PlayerSlotIndex | -1;
  gasPourCycle?: Record<string, boolean>;
  mechShoulderTimer?: number;
  mechEmpTimer?: number;
  mechRocketTimer?: number;
  // Necromancer private Souls & summon family state
  souls?: number;
  totalSoulsEarned?: number;
  necroFamily?: 'skull' | 'scythe' | null;
  necroSummonCd?: number;
  // Realm & Necromancer statuses (VS mode & HUD)
  cursedTimer?: number;
  cursedOwnerSlot?: PlayerSlotIndex | -1;
  starMarkedTimer?: number;
  starMarkedOwnerSlot?: PlayerSlotIndex | -1;
  slaggedTimer?: number;
  slaggedOwnerSlot?: PlayerSlotIndex | -1;
  sporedTimer?: number;
  sporedOwnerSlot?: PlayerSlotIndex | -1;
  reactionCooldown?: number;
  sporeTickAccum?: number;
  soulBoundTimer?: number;
  soulBoundOwnerSlot?: PlayerSlotIndex | -1;
  witherTimer?: number;
  witherAmount?: number;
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
  private seedSplitCursor = 0;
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
  private realmSummons: RealmSummon[] = [];
  private nextRealmSummonId = 1;
  private deployedStructures: DeployedStructure[] = [];
  private landmines: Landmine[] = [];
  private pools: GroundPool[] = [];
  private beams: BeamEffect[] = [];
  // Transient combat effects (Conductor Vex beats & Necromancer/Lord Sepulcher green-smoke soul drain tethers)
  private beatPulses: Array<{ ownerSlot: PlayerSlotIndex; x: number; y: number; pulsesLeft: number; timer: number; radius: number; damage: number }> = [];
  private soulDrainTethers: Array<{
    fromX: number; fromY: number; toX: number; toY: number;
    targetEnemyId?: number; targetPlayerSlot?: PlayerSlotIndex;
    life: number; maxLife: number; color: string; isBoss?: boolean; seed: number;
  }> = [];
  private delayedSlashes: DelayedSlash[] = [];
  private delayedMortars: DelayedMortar[] = [];
  private telegraphs: SpawnTelegraph[] = [];
  private projectiles: Projectile[] = [];
  private slashes: SlashArc[] = [];
  private pickups: Pickup[] = [];
  private particles: Particle[] = [];
  private texts: FloatingText[] = [];
  private props: GroundProp[] = [];
  private illusions: PhantasmIllusion[] = [];
  // Turn 9: VS Mode & stacking arena scale
  private vsRound = 1;
  private vsWinnerText = '';
  private vsLastRoundWinners: number[] = [];
  private arenaScaleMult = 1;
  private bananaPeels: Array<{ x: number; y: number; ownerSlot: PlayerSlotIndex; ownerTeam: number; life: number }> = [];
  private vsRoundEndDelay = 0;
  private vsTimeStopTimer = 0;
  private vsTimeStopOwner: PlayerSlotIndex | -1 = -1;
  // Turn 10: Chrono-Rind delayed time-echo blasts & VS dynamic camera
  private chronoEchoes: Array<{ x: number; y: number; timer: number; maxTimer: number; radius: number; damage: number }> = [];
  private camX = 0;
  private camY = 0;
  private camZoom = 1;
  // Live Danger 0–5 Realm Hazards
  private dangerHazards: Array<{
    kind: 'dew' | 'bramble' | 'lava' | 'tesla' | 'frost' | 'void_rift';
    x: number;
    y: number;
    x2?: number;
    y2?: number;
    radius: number;
    timer: number;
    telegraph: number;
    maxLife: number;
    tickTimer: number;
    dirX?: number;
    dirY?: number;
  }> = [];
  private dangerHazardSpawnTimer = 3.2;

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
      vsFormat: 'brawl',
      customTeams: [0, 0, 1, 1],
      playerCount: this.save.lastPlayerCount,
      danger: this.save.lastDanger,
      slots: [0, 1, 2, 3].map((i) => ({
        characterId: this.save.lastSlotCharacters[i],
        startingWeapon: this.save.lastSlotWeapons[i],
      })),
    };
    this.danger = this.lobby.danger;

    const p1Def = CHARACTER_MAP[this.lobby.slots[0].characterId];
    this.applyArenaShape(this.getEffectiveArenaShape(p1Def.id));
    this.demoPlayer = this.createPlayerState(0, p1Def.id, this.lobby.slots[0].startingWeapon);

    this.loadPlayerImage();
    this.generateGroundProps();
    this.handleResize();

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);

    this.emitSnapshot();
  }

  private computeStackedArenaScale(): number {
    if (this.lobby.mode !== 'standard') return 1;
    let delta = 0;
    for (let i = 0; i < this.lobby.playerCount; i++) {
      const mod = CHARACTER_MAP[this.lobby.slots[i].characterId]?.arenaScaleMod ?? 0;
      delta += mod;
    }
    return clamp(1 + delta, 0.62, 1.68);
  }

  private applyArenaShape(shape: ArenaShape) {
    const cfg = ARENA_CONFIGS[shape];
    this.arenaShape = shape;
    const scale = this.lobby.mode === 'standard' ? this.computeStackedArenaScale() : 1;
    this.arenaScaleMult = scale;
    this.arenaW = Math.round(cfg.width * scale);
    this.arenaH = Math.round(cfg.height * scale);
    this.arenaCircular = Boolean(cfg.circular);
    this.obstacles = cfg.obstacles.map((o) => ({
      x: Math.round(o.x * scale),
      y: Math.round(o.y * scale),
      w: Math.round(o.w * scale),
      h: Math.round(o.h * scale),
    }));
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

  private getEffectiveArenaShape(p1CharId: CharacterId): ArenaShape {
    if (this.lobby.mode === 'mirror_arena') return 'mirror_maze';
    if (this.lobby.mode === 'junkyard') return 'junkyard';
    if (this.lobby.mode === 'gym') return 'gym';
    if (this.lobby.mode === 'graveyard') return 'graveyard';
    if (this.lobby.mode === 'vs') return 'colosseum';
    if (this.lobby.mode === 'boss_rush') return 'boss_rush';
    return CHARACTER_MAP[p1CharId].arenaShape ?? 'standard';
  }

  private getActiveMaxWaves(): number {
    if (this.lobby.mode === 'blob_madness') return BLOB_MADNESS_WAVES;
    if (this.lobby.mode === 'mirror_arena') return MIRROR_ARENA_WAVES;
    if (this.lobby.mode === 'junkyard') return JUNKYARD_WAVES;
    if (this.lobby.mode === 'gym') return GYM_WAVES;
    if (this.lobby.mode === 'graveyard') return GRAVEYARD_WAVES;
    if (this.lobby.mode === 'boss_rush') return BOSS_RUSH_WAVES;
    if (this.lobby.mode === 'vs') return VS_MAX_ROUNDS;
    return MAX_WAVES;
  }

  private getActiveWaveMusicMode(): 'wave' | 'boss' | 'big_al' | 'chrono_rind' | 'd0' | 'd1' | 'd2' | 'd3' | 'd4' | 'd5' | 'vs' | 'grave_wave' | 'grave_boss' {
    if (this.lobby.mode === 'vs') return 'vs';
    if (this.lobby.mode === 'boss_rush') {
      const id = BOSS_RUSH_ORDER[Math.min(BOSS_RUSH_ORDER.length - 1, Math.max(0, this.wave - 1))];
      return BOSS_ARCHETYPE_MAP[id].musicTrack;
    }
    if (this.lobby.mode === 'graveyard') return this.isBossWave ? 'grave_boss' : 'grave_wave';
    if (this.isBossWave) return this.lobby.mode === 'gym' ? 'big_al' : 'boss';
    if (this.lobby.mode === 'standard') return DANGER_MAP[this.danger].musicTrack;
    return 'wave';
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
      if (this.lobby.playerCount === 2) {
        // 2-player mode: P2 uses Arrow Keys + R-Shift
        if (code === 'ShiftRight') this.triggerDashSlot(1);
      } else if (this.lobby.playerCount === 3) {
        // 3-player mode: P2 uses TFGH + R, P3 uses Arrows + R-Shift
        if (code === 'KeyR') this.triggerDashSlot(1);
        if (code === 'ShiftRight') this.triggerDashSlot(2);
      } else {
        // 4-player mode: P2 uses TFGH + R, P3 uses IJKL + U, P4 uses Arrows + R-Shift
        if (code === 'KeyR') this.triggerDashSlot(1);
        if (code === 'KeyU') this.triggerDashSlot(2);
        if (code === 'ShiftRight') this.triggerDashSlot(3);
      }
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
      if (this.players.length === 2) {
        if (this.keys.has('ArrowLeft')) x -= 1;
        if (this.keys.has('ArrowRight')) x += 1;
        if (this.keys.has('ArrowUp')) y -= 1;
        if (this.keys.has('ArrowDown')) y += 1;
      } else {
        if (this.keys.has('KeyF')) x -= 1;
        if (this.keys.has('KeyH')) x += 1;
        if (this.keys.has('KeyT')) y -= 1;
        if (this.keys.has('KeyG')) y += 1;
      }
    } else if (slot === 2) {
      if (this.players.length === 3) {
        if (this.keys.has('ArrowLeft')) x -= 1;
        if (this.keys.has('ArrowRight')) x += 1;
        if (this.keys.has('ArrowUp')) y -= 1;
        if (this.keys.has('ArrowDown')) y += 1;
      } else {
        if (this.keys.has('KeyJ')) x -= 1;
        if (this.keys.has('KeyL')) x += 1;
        if (this.keys.has('KeyI')) y -= 1;
        if (this.keys.has('KeyK')) y += 1;
      }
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
    if (!p || !p.alive || this.phase !== 'PLAYING') return;
    const def = CHARACTER_MAP[p.characterId];
    // VS CARNIVAL FUN SHOP: 1-round ability replaces Dash!
    if (this.lobby.mode === 'vs' && p.funAbilityId) {
      if (p.dashCooldownTimer > 0) return;
      soundEngine.unlock();
      this.triggerFunAbility(p, p.funAbilityId);
      return;
    }
    // THE FINAL MELON: No dash! Once per wave transforms into any of the 11 bosses (incl. Chrono-Rind) for 10s!
    if (def.isFinalMelon) {
      if (p.morphBossId) return;
      if (p.morphUsedThisWave) {
        this.spawnText(p.x, p.y - 30, 'MORPH USED', '#ffd166', 11);
        return;
      }
      soundEngine.unlock();
      const pickId = ALL_BOSS_IDS[Math.floor(Math.random() * ALL_BOSS_IDS.length)];
      const arch = BOSS_ARCHETYPE_MAP[pickId];
      const morphHp = Math.round(
        this.getRegularEnemyBaseHp() * arch.hpMult * 1.5 * (1 + 0.25 * Math.max(1, this.players.length))
      );
      p.morphUsedThisWave = true;
      p.morphBossId = pickId;
      p.morphTimer = 10.0;
      p.morphDuration = 10.0;
      p.morphPreMaxHp = p.stats.maxHp;
      p.morphPreRadius = p.radius;
      p.morphPreScale = p.bodyScale;
      p.morphAttackTimer = 0.4;
      p.morphMoveIdx = 0;
      p.morphLaserTimer = 0;
      p.stats.maxHp = morphHp;
      p.hp = morphHp;
      p.radius = arch.radius;
      p.bodyScale = Math.max(1.5, arch.radius / 24);
      p.invulnTimer = Math.max(p.invulnTimer, 0.8);
      soundEngine.playBossSpawn();
      this.screenShake = Math.max(this.screenShake, 12);
      this.spawnRing(p.x, p.y, arch.radius * 2.4, arch.accentColor);
      this.spawnText(p.x, p.y - arch.radius - 18, `FORM: ${arch.name.toUpperCase()}!`, arch.accentColor, 15);
      this.emitSnapshot();
      return;
    }
    // THE NEW MECH (Wave 10+ / Bonus W5+ / VS): Standard Dash is replaced by once-per-wave 10s Sky Flight!
    if (def.isNewMech && (p.mechStage ?? 1) >= 3) {
      if ((p.skyFlightTimer ?? 0) > 0) return;
      if (!p.skyFlightReady) {
        this.spawnText(p.x, p.y - 30, 'FLIGHT USED', '#ffaa44', 11);
        return;
      }
      soundEngine.unlock();
      p.skyFlightReady = false;
      p.skyFlightTimer = 10.0;
      p.skyFlightBombTimer = 0.3;
      p.invulnTimer = Math.max(p.invulnTimer, 10.2);
      soundEngine.playDash();
      this.spawnRing(p.x, p.y, 92, '#ffaa44');
      this.spawnText(p.x, p.y - 38, 'SKY FLIGHT! (10s)', '#ffe082', 14);
      this.emitSnapshot();
      return;
    }
    // NECROMANCER: No dash! Spends private Souls to summon Spectral Ghosts (Skull) or Skeleton Warriors (Scythe)!
    if (def.isNecromancer) {
      soundEngine.unlock();
      this.triggerNecroSoulSummon(p);
      return;
    }
    // SIGNATURE EXPANSION: Dash-replacing Active Abilities!
    if (def.dashAbility) {
      if (p.dashCooldownTimer > 0) return;
      soundEngine.unlock();
      this.triggerSignatureDashAbility(p, def.dashAbility, slot);
      return;
    }
    if (p.dashCooldownTimer > 0) return;
    soundEngine.unlock();
    const cdScale = 1 + p.stats.dashCooldownPct / 100;
    // Dash cooldown lower cap removed (keep tiny 0.02s safety epsilon only)
    p.dashCooldown = Math.max(0.02, 1.75 / Math.max(0.05, cdScale));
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

    // Hypersonic dash leaves a wide BLUE fire trail dealing 2× damage!
    if (def.burningTrail) {
      this.spawnBlueFireBurst(p, p.x, p.y);
      this.spawnRing(p.x, p.y, 46, '#38bdf8');
    }
  }

  private triggerSignatureDashAbility(p: PlayerState, ability: NonNullable<CharacterDef['dashAbility']>, slot: PlayerSlotIndex) {
    const cdScale = Math.max(0.05, 1 + p.stats.dashCooldownPct / 100);
    const mv = this.getSlotMoveVector(slot);
    const moveLen = Math.hypot(mv.x, mv.y);
    const dx = moveLen > 0.1 ? mv.x / moveLen : (p.facing >= 0 ? 1 : -1);
    const dy = moveLen > 0.1 ? mv.y / moveLen : 0;
    const baseDmg = Math.max(12, Math.round((28 + p.stats.elementalDmg * 2.2 + p.stats.meleeDmg * 1.4 + this.wave * 3) * (1 + p.stats.damagePct / 100) * GLOBAL_PLAYER_DMG_MULT));
    this.save.totalDashes += 1;
    if (ability === 'soul_summon') {
      this.triggerNecroSoulSummon(p);
      return;
    }
    if (ability === 'page_fold' || ability === 'bellows_puff' || ability === 'puff_hop') {
      this.triggerRealmDashAbility(p, ability, dx, dy, cdScale, baseDmg);
      return;
    }
    soundEngine.playSignatureAbility(ability);

    if (ability === 'drop_beat') {
      p.dashCooldown = Math.max(0.25, 4.2 / cdScale);
      p.dashCooldownTimer = p.dashCooldown;
      this.beatPulses.push({ ownerSlot: p.slot, x: p.x, y: p.y, pulsesLeft: 3, timer: 0.02, radius: 180, damage: Math.round(baseDmg * 0.85) });
      this.spawnText(p.x, p.y - 36, 'DROP THE BEAT!', '#fbbf24', 15);
    }
  }

  private getNecroWeaponTierSums(p: PlayerState): { skullSum: number; scytheSum: number; family: 'skull' | 'scythe' | null } {
    let skullSum = 0;
    let scytheSum = 0;
    for (const w of p.weapons) {
      if (w.id === 'skull_of_the_undead') skullSum += w.tier;
      else if (w.id === 'the_scythe') scytheSum += w.tier;
    }
    const family: 'skull' | 'scythe' | null =
      p.necroFamily ?? (skullSum > 0 ? 'skull' : scytheSum > 0 ? 'scythe' : null);
    return { skullSum, scytheSum, family };
  }

  private getEffectiveNecroMasteryLv(tierSum: number): 1 | 2 | 3 | 4 | 5 | 6 {
    const base = getNecroMasteryLv(tierSum);
    return this.lobby.mode === 'vs' ? (Math.max(3, base) as 1 | 2 | 3 | 4 | 5 | 6) : base;
  }

  private triggerNecroSoulSummon(p: PlayerState) {
    if ((p.necroSummonCd ?? 0) > 0) return;
    const { skullSum, scytheSum, family } = this.getNecroWeaponTierSums(p);
    const activeFamily: 'skull' | 'scythe' = family ?? (scytheSum > skullSum ? 'scythe' : 'skull');
    const tierSum = activeFamily === 'skull' ? skullSum : scytheSum;
    const lv = this.getEffectiveNecroMasteryLv(tierSum);
    const cost = getNecroSummonCost(activeFamily, lv, p.itemCounts['iron_gate_key'] ?? 0);
    const souls = p.souls ?? 0;
    if (souls < cost) {
      this.spawnText(p.x, p.y - 36, `NEED ${cost} SOULS`, '#9cf6d9', 11);
      return;
    }
    const flute = p.itemCounts['bone_flute'] ?? 0;
    p.souls = souls - cost;
    p.necroSummonCd = Math.max(0.18, 0.36 * Math.pow(0.88, flute));
    p.dashCooldown = p.necroSummonCd;
    p.dashCooldownTimer = p.necroSummonCd;
    this.save.totalDashes += 1;

    const kind: RealmSummon['kind'] = activeFamily === 'skull' ? 'spectral_ghost' : 'skeleton_warrior';
    const angle = Math.random() * Math.PI * 2;
    this.spawnNecroSummon(p, kind, lv, p.x + Math.cos(angle) * 34, p.y + Math.sin(angle) * 34);
    soundEngine.playSignatureAbility('soul_summon');
    const title = activeFamily === 'skull' ? getNecroGhostTitle(lv) : getNecroSkeletonTitle(lv);
    this.spawnText(p.x, p.y - 40, `RISE: ${title.toUpperCase()}!`, activeFamily === 'skull' ? '#3ee89b' : '#cbd5e1', 12);
    this.emitSnapshot();
  }

  private addNecroSouls(p: PlayerState, amount: number, x: number, y: number, bonusLabel?: string) {
    if (!CHARACTER_MAP[p.characterId].isNecromancer || amount <= 0) return;
    p.souls = (p.souls ?? 0) + amount;
    p.totalSoulsEarned = (p.totalSoulsEarned ?? 0) + amount;
    this.spawnText(x, y - 22, `+${amount} SOUL${amount > 1 ? 'S' : ''}${bonusLabel ? ` ${bonusLabel}` : ''}`, '#3ee89b', 11);
  }

  private applySoulBoundToEnemy(e: Enemy, dur: number, slot: PlayerSlotIndex) {
    e.soulBoundTimer = Math.max(e.soulBoundTimer ?? 0, dur);
    e.soulBoundOwnerSlot = slot;
    this.checkEnemyStatusReactions(e, slot);
  }

  private applySoulBoundToPlayer(target: PlayerState, dur: number, slot: PlayerSlotIndex) {
    target.soulBoundTimer = Math.max(target.soulBoundTimer ?? 0, dur);
    target.soulBoundOwnerSlot = slot;
    this.checkPlayerStatusReactions(target, slot);
  }

  private applySignatureMeleeHitEnemy(p: PlayerState, e: Enemy, def: (typeof WEAPONS)[number], baseDmg: number) {
    if (e.hp <= 0) return;
    if (def.id === 'the_scythe') {
      const sbDur = 6.0 + (p.stats.soulbound ?? 0) * 0.08 + (p.itemCounts['lantern_oil'] ?? 0) * 1.5;
      this.applySoulBoundToEnemy(e, sbDur, p.slot);
      this.spawnRing(e.x, e.y, 44, '#3ee89b');
      // Soul-Bound enemies immediately draw nearby spectral/skeleton minions in!
      for (const s of this.realmSummons) {
        if (s.ownerSlot === p.slot && s.kind !== 'mushroom_turret' && Math.hypot(e.x - s.x, e.y - s.y) <= 220) {
          s.attackTimer = Math.min(s.attackTimer, 0.14);
        }
      }
    } else if (def.id === 'forge_hammer') {
      const slagDur = 5.5 + (p.stats.temper ?? 0) * 0.05;
      this.applySlaggedToEnemy(e, slagDur, p.slot);
      this.screenShake = Math.max(this.screenShake, 5);
      this.spawnRing(e.x, e.y, 68 + (p.stats.temper ?? 0) * 0.4, '#f97316');
      for (const other of this.enemies) {
        if (other.id !== e.id && other.hp > 0 && Math.hypot(other.x - e.x, other.y - e.y) <= 72 + other.radius) {
          this.applySlaggedToEnemy(other, slagDur * 0.75, p.slot);
          other.hp -= Math.max(2, Math.round(baseDmg * 0.35));
        }
      }
      if ((e.burnTimer ?? 0) > 0 || (e.fueledTimer ?? 0) > 0) {
        this.checkEnemyStatusReactions(e, p.slot);
      } else if (Math.random() < 0.35) {
        this.applyBurnToEnemy(e, 3.0, Math.max(4, Math.round(baseDmg * 0.2)), p.slot, 0);
      }
    } else if (def.id === 'mycelium_whip') {
      const spDur = 6.0 + (p.stats.mycelium ?? 0) * 0.06;
      if ((e.sporedTimer ?? 0) > 0) {
        this.spawnRing(e.x, e.y, 58 + (p.stats.mycelium ?? 0) * 0.4, '#2dd4bf');
        const popDmg = Math.max(6, Math.round(baseDmg * 0.45 + (p.stats.mycelium ?? 0) * 0.5));
        e.hp -= popDmg;
        this.spawnText(e.x, e.y - e.radius - 12, `POP ${popDmg}`, '#5eead4', 12);
      }
      this.applySporedToEnemy(e, spDur, p.slot);
    }
  }

  private applySignatureMeleeHitVs(p: PlayerState, opp: PlayerState, def: (typeof WEAPONS)[number], _wx: number, _wy: number, _baseDmg: number) {
    if (def.id === 'the_scythe') {
      this.applySoulBoundToPlayer(opp, 6.0 + (p.stats.soulbound ?? 0) * 0.06, p.slot);
      this.checkPlayerStatusReactions(opp, p.slot);
    } else if (def.id === 'forge_hammer') {
      this.applySlaggedToPlayer(opp, 5.5 + (p.stats.temper ?? 0) * 0.04, p.slot);
      this.checkPlayerStatusReactions(opp, p.slot);
    } else if (def.id === 'mycelium_whip') {
      this.applySporedToPlayer(opp, 5.5 + (p.stats.mycelium ?? 0) * 0.04, p.slot);
      this.checkPlayerStatusReactions(opp, p.slot);
    }
  }

  private updateSignaturePlayerState(p: PlayerState, _def: CharacterDef, dt: number) {
    if ((p.necroSummonCd ?? 0) > 0) {
      p.necroSummonCd = Math.max(0, (p.necroSummonCd ?? 0) - dt);
    }
    if ((p.soulBoundTimer ?? 0) > 0) {
      p.soulBoundTimer = Math.max(0, (p.soulBoundTimer ?? 0) - dt);
    }
    if ((p.witherTimer ?? 0) > 0) {
      p.witherTimer = Math.max(0, (p.witherTimer ?? 0) - dt);
      if (p.witherTimer <= 0) p.witherAmount = 0;
    }
  }

  private updateSignatureEffects(dt: number) {
    // 1. Conductor Vex 3-Pulse Drop the Beat Tempo Rings
    for (let i = this.beatPulses.length - 1; i >= 0; i--) {
      const bp = this.beatPulses[i];
      bp.timer -= dt;
      if (bp.timer <= 0) {
        bp.pulsesLeft -= 1;
        bp.timer = 0.42;
        const owner = this.players[bp.ownerSlot];
        soundEngine.playSignatureAbility('symphony');
        this.spawnRing(bp.x, bp.y, bp.radius, bp.pulsesLeft === 0 ? '#fde047' : '#c084fc');
        for (const ally of this.players) {
          if (!ally.alive) continue;
          if (this.lobby.mode === 'vs' && owner && ally.vsTeam !== owner.vsTeam) continue;
          if (Math.hypot(ally.x - bp.x, ally.y - bp.y) <= bp.radius + ally.radius) {
            ally.dashSurgeTimer = Math.max(ally.dashSurgeTimer, 2.0);
            ally.shieldHp = Math.min(Math.round(ally.stats.maxHp * 0.3), ally.shieldHp + 8);
          }
        }
        if (this.lobby.mode === 'vs' && owner) {
          for (const opp of this.players) {
            if (!opp.alive || opp.vsTeam === owner.vsTeam) continue;
            if (Math.hypot(opp.x - bp.x, opp.y - bp.y) <= bp.radius + opp.radius) {
              this.damageOpponentPlayer(owner, opp, bp.damage, bp.x, bp.y, 0);
            }
          }
        } else {
          for (const e of [...this.enemies]) {
            if (Math.hypot(e.x - bp.x, e.y - bp.y) <= bp.radius + e.radius) {
              this.damageEnemy(e, bp.damage, false, Math.atan2(e.y - bp.y, e.x - bp.x), 260, bp.ownerSlot, 0, false);
            }
          }
        }
        if (bp.pulsesLeft <= 0) this.beatPulses.splice(i, 1);
      }
    }
    // 2. Green-smoke soul drain tethers (Skull of the Undead & Lord Sepulcher Grave Siphon)
    for (let i = this.soulDrainTethers.length - 1; i >= 0; i--) {
      const td = this.soulDrainTethers[i];
      td.life -= dt;
      if (td.targetEnemyId !== undefined) {
        const te = this.enemies.find((e) => e.id === td.targetEnemyId);
        if (te && te.hp > 0) {
          td.fromX = te.x;
          td.fromY = te.y;
        }
      } else if (td.targetPlayerSlot !== undefined) {
        const tp = this.players[td.targetPlayerSlot];
        if (tp && tp.alive) {
          td.fromX = tp.x;
          td.fromY = tp.y;
        }
      }
      if (td.life <= 0) {
        this.soulDrainTethers.splice(i, 1);
      }
    }
  }

  private triggerFunAbility(p: PlayerState, abilityId: FunAbilityId) {
    const fa = FUN_ABILITY_MAP[abilityId];
    p.dashCooldown = fa.cooldown;
    p.dashCooldownTimer = fa.cooldown;
    const mv = this.getSlotMoveVector(p.slot);
    const moveAng = Math.hypot(mv.x, mv.y) > 0.1 ? Math.atan2(mv.y, mv.x) : (p.facing >= 0 ? 0 : Math.PI);
    const enemies = this.players.filter((o) => o.alive && o.vsTeam !== p.vsTeam);
    const nearestOpp = enemies.length > 0
      ? enemies.reduce((a, b) => (distSq(p.x, p.y, a.x, a.y) < distSq(p.x, p.y, b.x, b.y) ? a : b))
      : null;
    const oppAng = nearestOpp ? Math.atan2(nearestOpp.y - p.y, nearestOpp.x - p.x) : moveAng;

    this.spawnText(p.x, p.y - 34, fa.name.toUpperCase(), fa.color, 13);
    soundEngine.playDash();

    switch (abilityId) {
      case 'confetti_blink': {
        this.spawnRing(p.x, p.y, 70, fa.color);
        const dest = this.clampToArena(p.x + Math.cos(moveAng) * 210, p.y + Math.sin(moveAng) * 210, p.radius);
        p.x = dest.x;
        p.y = dest.y;
        p.invulnTimer = Math.max(p.invulnTimer, 0.35);
        this.spawnRing(p.x, p.y, 85, fa.color);
        for (let k = 0; k < 14; k++) {
          const a = Math.random() * Math.PI * 2;
          const sp = randRange(70, 210);
          this.particles.push({ x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, size: randRange(4, 7), color: k % 2 ? '#ff6ba9' : '#ffd166', life: 0.5, maxLife: 0.5, shape: 'circle' });
        }
        break;
      }
      case 'pie_toss': {
        this.projectiles.push({
          fromPlayer: true,
          fromFunAbility: true,
          ownerSlot: p.slot,
          x: p.x + Math.cos(oppAng) * 20,
          y: p.y + Math.sin(oppAng) * 20,
          vx: Math.cos(oppAng) * 560,
          vy: Math.sin(oppAng) * 560,
          radius: 14,
          damage: 28 + Math.round(p.stats.rangedDmg * 1.4),
          life: 1.5,
          color: '#fff4d6',
          accent: '#f59e0b',
          knockback: 260,
          bounces: 0,
          pierce: 0,
          aoeRadius: 60,
          chillDuration: 1.8,
          crit: false,
          hitIds: new Set(),
        });
        soundEngine.playShoot(true);
        break;
      }
      case 'bouncy_balloon': {
        this.spawnRing(p.x, p.y, 135, '#ff7eb6');
        for (const o of enemies) {
          if (Math.hypot(o.x - p.x, o.y - p.y) <= 145) {
            const a = Math.atan2(o.y - p.y, o.x - p.x);
            o.vx += Math.cos(a) * 620;
            o.vy += Math.sin(a) * 620;
            this.damageOpponentPlayer(p, o, 22, p.x, p.y, 0);
          }
        }
        p.invulnTimer = Math.max(p.invulnTimer, 0.45);
        break;
      }
      case 'banana_peel': {
        this.bananaPeels.push({ x: p.x, y: p.y + 8, ownerSlot: p.slot, ownerTeam: p.vsTeam, life: 14 });
        if (this.bananaPeels.length > 12) this.bananaPeels.shift();
        this.spawnRing(p.x, p.y, 38, '#facc15');
        break;
      }
      case 'sparkler_spin': {
        this.spawnRing(p.x, p.y, 115, '#fde047');
        for (let k = 0; k < 10; k++) {
          const a = (Math.PI * 2 * k) / 10;
          this.projectiles.push({
            fromPlayer: true,
            fromFunAbility: true,
            ownerSlot: p.slot,
            x: p.x + Math.cos(a) * 18,
            y: p.y + Math.sin(a) * 18,
            vx: Math.cos(a) * 440,
            vy: Math.sin(a) * 440,
            radius: 7,
            damage: 20,
            life: 0.72,
            color: '#fde047',
            accent: '#ff6b6b',
            knockback: 120,
            bounces: 0,
            pierce: 0,
            aoeRadius: 0,
            chillDuration: 0,
            crit: false,
            hitIds: new Set(),
          });
        }
        soundEngine.playZap();
        break;
      }
      case 'springboard_slam': {
        const dest = nearestOpp
          ? this.clampToArena(nearestOpp.x - Math.cos(oppAng) * 28, nearestOpp.y - Math.sin(oppAng) * 28, p.radius)
          : this.clampToArena(p.x + Math.cos(moveAng) * 240, p.y + Math.sin(moveAng) * 240, p.radius);
        p.x = dest.x;
        p.y = dest.y;
        this.screenShake = Math.max(this.screenShake, 10);
        this.spawnRing(p.x, p.y, 150, '#fb923c');
        for (const o of enemies) {
          if (Math.hypot(o.x - p.x, o.y - p.y) <= 155) {
            this.damageOpponentPlayer(p, o, 46, p.x, p.y, 0.25);
          }
        }
        soundEngine.playShoot(true);
        break;
      }
      case 'trick_mirror_clone': {
        for (let k = 0; k < 3; k++) {
          const a = (Math.PI * 2 * k) / 3 + randRange(-0.3, 0.3);
          this.illusions.push({
            ownerSlot: p.slot,
            x: p.x,
            y: p.y,
            vx: Math.cos(a) * 210,
            vy: Math.sin(a) * 210,
            radius: p.radius,
            hp: 40,
            life: 4.5,
            maxLife: 4.5,
            walkAnim: 0,
            facing: Math.cos(a) >= 0 ? 1 : -1,
          });
        }
        const blink = this.clampToArena(p.x + Math.cos(moveAng) * 145, p.y + Math.sin(moveAng) * 145, p.radius);
        p.x = blink.x;
        p.y = blink.y;
        this.spawnRing(p.x, p.y, 75, '#7ef9ff');
        break;
      }
      case 'firework_volley': {
        soundEngine.playShoot(true);
        for (let k = 0; k < 7; k++) {
          const a = oppAng + (k - 3) * 0.16;
          this.projectiles.push({
            fromPlayer: true,
            fromFunAbility: true,
            ownerSlot: p.slot,
            x: p.x + Math.cos(a) * 22,
            y: p.y + Math.sin(a) * 22,
            vx: Math.cos(a) * 620,
            vy: Math.sin(a) * 620,
            radius: 9,
            damage: 34,
            life: 1.4,
            color: k % 2 ? '#f43f5e' : '#38bdf8',
            accent: '#fde047',
            knockback: 180,
            bounces: 0,
            pierce: 0,
            aoeRadius: 56,
            chillDuration: 0,
            homing: true,
            crit: true,
            hitIds: new Set(),
          });
        }
        break;
      }
      case 'cannonball_meteor': {
        const targetX = nearestOpp ? nearestOpp.x : p.x + Math.cos(moveAng) * 220;
        const targetY = nearestOpp ? nearestOpp.y : p.y + Math.sin(moveAng) * 220;
        this.delayedMortars.push({
          fromPlayer: true,
          ownerSlot: p.slot,
          x: targetX,
          y: targetY,
          radius: 175,
          damage: 92,
          timer: 0.68,
          duration: 0.68,
          color: '#ef4444',
        });
        this.spawnText(targetX, targetY - 22, 'INCOMING!', '#fca5a5', 14);
        soundEngine.playShoot(true);
        break;
      }
      case 'big_top_timestop': {
        this.vsTimeStopTimer = 2.8;
        this.vsTimeStopOwner = p.slot;
        this.spawnRing(p.x, p.y, 420, '#c084fc');
        this.spawnText(p.x, p.y - 46, 'TIME STOP!', '#f0abfc', 18);
        soundEngine.playUnlock();
        for (const o of enemies) {
          o.frozenTimer = Math.max(o.frozenTimer ?? 0, 2.8);
        }
        break;
      }
    }
  }

  private updateBananaPeels(dt: number) {
    for (let i = this.bananaPeels.length - 1; i >= 0; i--) {
      const b = this.bananaPeels[i];
      b.life -= dt;
      if (b.life <= 0) {
        this.bananaPeels.splice(i, 1);
        continue;
      }
      for (const p of this.players) {
        if (!p.alive || p.vsTeam === b.ownerTeam) continue;
        if (Math.hypot(p.x - b.x, p.y - b.y) <= p.radius + 18) {
          p.confusedTimer = Math.max(p.confusedTimer ?? 0, 2.2);
          p.confuseStepTimer = 0;
          const owner = this.players[b.ownerSlot];
          if (owner) this.damageOpponentPlayer(owner, p, 24, b.x, b.y, 0);
          this.spawnText(p.x, p.y - 34, 'SLIPPED!', '#fde047', 14);
          this.bananaPeels.splice(i, 1);
          break;
        }
      }
    }
  }

  private damageOpponentPlayer(
    attacker: PlayerState,
    victim: PlayerState,
    rawDmg: number,
    fromX: number,
    fromY: number,
    confuseChance = 0
  ) {
    if (!victim.alive || victim.vsTeam === attacker.vsTeam || victim.invulnTimer > 0 || (victim.skyFlightTimer ?? 0) > 0) return;
    const pvpDmg = Math.max(2, Math.round(rawDmg * 0.42));
    this.damagePlayer(victim, pvpDmg, fromX, fromY);
    if (confuseChance > 0 && Math.random() * 100 < confuseChance) {
      victim.confusedTimer = Math.max(victim.confusedTimer ?? 0, 2.1);
      victim.confuseStepTimer = 0;
      this.spawnText(victim.x, victim.y - 42, 'CONFUSED?', '#f472b6', 13);
    }
  }

  private finishVsRound(alivePlayers: PlayerState[]) {
    this.vsRoundEndDelay = 0;
    this.vsTimeStopTimer = 0;
    this.vsTimeStopOwner = -1;
    let winningTeams = new Set<number>();
    if (alivePlayers.length > 0) {
      const aliveTeamSet = new Set(alivePlayers.map((p) => p.vsTeam));
      if (aliveTeamSet.size === 1) {
        winningTeams = aliveTeamSet;
      } else {
        // Timeout tie-break: highest team HP%
        let bestHpPct = -1;
        for (const t of aliveTeamSet) {
          const teamMembers = this.players.filter((p) => p.vsTeam === t);
          const pct = teamMembers.reduce((s, p) => s + (p.alive ? p.hp / Math.max(1, p.stats.maxHp) : 0), 0) / teamMembers.length;
          if (pct > bestHpPct) {
            bestHpPct = pct;
            winningTeams = new Set([t]);
          }
        }
      }
    }

    this.vsLastRoundWinners = [];
    for (const p of this.players) {
      p.funAbilityId = null; // Fun Shop items last 1 round ONLY!
      const isWin = winningTeams.has(p.vsTeam);
      p.vsIsRoundWinner = isWin;
      p.vsFunShopPicked = false;
      p.vsReady = !isWin;
      if (isWin) {
        p.vsRoundWins += 1;
        this.vsLastRoundWinners.push(p.slot);
        p.vsFunShopOffers = this.rollFunShopOffers();
      } else {
        p.vsFunShopOffers = [];
      }
    }

    if (this.vsRound >= VS_MAX_ROUNDS) {
      // Determine overall champion(s)
      const maxWins = Math.max(...this.players.map((p) => p.vsRoundWins));
      const champs = this.players.filter((p) => p.vsRoundWins === maxWins);
      if (this.lobby.vsFormat !== 'brawl') {
        const t = champs[0].vsTeam;
        this.vsWinnerText = t === 0 ? 'Team Coral Wins!' : 'Team Cobalt Wins!';
      } else if (champs.length === 1) {
        this.vsWinnerText = `P${champs[0].slot + 1} ${CHARACTER_MAP[champs[0].characterId].name} Wins!`;
      } else {
        this.vsWinnerText = `Draw: ${champs.map((c) => `P${c.slot + 1}`).join(' & ')}`;
      }
      this.save.vsCompletions = (this.save.vsCompletions ?? 0) + 1;
      this.save.savedRun = null;
      this.phase = 'VS_END';
      soundEngine.setMusicMode('off');
      soundEngine.playUnlock();
      this.checkUnlocks(0, false); // NEVER advances Danger progression
      this.emitSnapshot();
      return;
    }

    this.phase = 'VS_CARNIVAL_SHOP';
    soundEngine.setMusicMode('carnival');
    soundEngine.playUnlock();
    this.emitSnapshot();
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
    if (this.lobby.mode === 'vs') {
      if (count === 3 && this.lobby.vsFormat !== '2v1' && this.lobby.vsFormat !== 'brawl') {
        this.lobby.vsFormat = 'brawl';
      } else if (count === 4 && this.lobby.vsFormat !== '2v2' && this.lobby.vsFormat !== '3v1' && this.lobby.vsFormat !== 'brawl') {
        this.lobby.vsFormat = 'brawl';
      } else if (count < 3) {
        this.lobby.vsFormat = 'brawl';
      }
    }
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
    if (slot === 0 || this.lobby.mode === 'standard') {
      this.applyArenaShape(this.getEffectiveArenaShape(this.lobby.slots[0].characterId));
    }
    if (slot === 0) {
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
    if (mode === 'vs' && this.lobby.playerCount < 2) {
      this.lobby.playerCount = 2;
    }
    if (mode === 'vs') {
      if (this.lobby.playerCount === 3 && this.lobby.vsFormat !== '2v1') this.lobby.vsFormat = 'brawl';
      else if (this.lobby.playerCount === 4 && this.lobby.vsFormat !== '2v2' && this.lobby.vsFormat !== '3v1') this.lobby.vsFormat = 'brawl';
      else if (this.lobby.playerCount < 3) this.lobby.vsFormat = 'brawl';
    }
    const p1Def = CHARACTER_MAP[this.lobby.slots[0].characterId];
    this.applyArenaShape(this.getEffectiveArenaShape(p1Def.id));
    if (this.phase === 'TITLE') {
      this.enemies = [];
      this.spawnTimer = 0.2;
      this.demoPlayer = this.createPlayerState(0, p1Def.id, this.lobby.slots[0].startingWeapon);
    }
    this.emitSnapshot();
  }

  setVsFormat(format: VsMatchFormat) {
    soundEngine.unlock();
    const pc = this.lobby.playerCount;
    if (format === '2v1' && pc === 3) {
      this.lobby.vsFormat = '2v1';
      this.lobby.customTeams = [0, 0, 1, 1];
    } else if (format === '2v2' && pc === 4) {
      this.lobby.vsFormat = '2v2';
      this.lobby.customTeams = [0, 0, 1, 1];
    } else if (format === '3v1' && pc === 4) {
      this.lobby.vsFormat = '3v1';
      this.lobby.customTeams = [0, 0, 0, 1];
    } else {
      this.lobby.vsFormat = 'brawl';
    }
    this.emitSnapshot();
  }

  setVsCustomTeam(slot: PlayerSlotIndex, team: 0 | 1) {
    soundEngine.unlock();
    const next: [number, number, number, number] = [...this.lobby.customTeams];
    next[slot] = team;
    // Safety guard: ensure at least 1 active player remains on each team
    const activeTeams = next.slice(0, this.lobby.playerCount);
    if (!activeTeams.includes(0) || !activeTeams.includes(1)) {
      this.showToast('Need at least 1 player per team!');
      this.emitSnapshot();
      return;
    }
    this.lobby.customTeams = next;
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
      vsFormat: 'brawl',
      customTeams: [0, 0, 1, 1],
      playerCount: this.save.lastPlayerCount,
      danger: this.save.lastDanger,
      slots: [0, 1, 2, 3].map((i) => ({
        characterId: this.save.lastSlotCharacters[i],
        startingWeapon: this.save.lastSlotWeapons[i],
      })),
    };
    this.danger = this.lobby.danger;
    const p1Def = CHARACTER_MAP[this.lobby.slots[0].characterId];
    this.applyArenaShape(this.getEffectiveArenaShape(p1Def.id));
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
      vsFormat: 'brawl',
      customTeams: [0, 0, 1, 1],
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
      soundEngine.setMusicMode(this.getActiveWaveMusicMode());
      this.emitSnapshot();
    }
  }

  saveAndLeaveRun() {
    if (this.lobby.mode === 'vs') {
      this.returnToTitle();
      return;
    }
    const saved: SavedRunState = {
      savedAt: Date.now(),
      mode: this.lobby.mode,
      danger: this.danger,
      playerCount: this.lobby.playerCount,
      wave: this.wave,
      phase: this.phase === 'BETWEEN_WAVES' ? 'BETWEEN_WAVES' : 'WAVE_START',
      runTimeSec: this.runTimeSec,
      totalKills: this.totalKills,
      seedSplitCursor: this.seedSplitCursor,
      isEndless: this.isEndless,
      players: this.players.map((p) => ({
        slot: p.slot,
        characterId: p.characterId,
        hp: Math.max(1, Math.ceil(p.hp)),
        seeds: p.seeds,
        bagSeeds: p.bagSeeds,
        level: p.level,
        xp: p.xp,
        xpToNext: p.xpToNext,
        kills: p.kills,
        damageTaken: p.damageTaken,
        weapons: p.weapons.map((w) => ({ id: w.id, tier: w.tier })),
        items: { ...p.itemCounts },
        structures: { ...p.structureCounts },
        permMods: { ...p.levelUpBonus },
        architectTurret: p.architectTurret ? { ...p.architectTurret, items: { ...p.architectTurret.items } } : null,
        bannedIds: [...p.bannedIds],
        pendingLevelUps: p.pendingLevelUps,
        shopOffers: p.shopOffers.map((o) => ({ ...o })),
        shopRerollCost: p.shopRerollCost,
        levelUpRerollCost: p.levelUpRerollCost,
        tempWaveMeleeBonus: p.tempWaveMeleeBonus,
        vampireHpGained: p.vampireHpGained,
        dodgesCount: p.dodgesCount,
        gymMuscleStage: p.gymMuscleStage ?? 0,
        mechStage: p.mechStage ?? 1,
        souls: p.souls ?? 0,
        totalSoulsEarned: p.totalSoulsEarned ?? 0,
        necroFamily: p.necroFamily ?? null,
      })),
    };
    this.save.savedRun = saved;
    persistSaveData(this.save);
    this.phase = 'TITLE';
    soundEngine.setMusicMode('off');
    this.resetDemoScene();
    this.showToast(`Run saved at Wave ${saved.wave}`);
    this.emitSnapshot();
  }

  resumeSavedRun() {
    const saved = this.save.savedRun;
    if (!saved) return;
    soundEngine.unlock();
    this.lobby.mode = saved.mode;
    this.lobby.playerCount = saved.playerCount;
    this.lobby.danger = saved.danger;
    this.danger = saved.danger;
    saved.players.forEach((sp, i) => {
      this.lobby.slots[i] = {
        characterId: sp.characterId,
        startingWeapon: sp.weapons[0]?.id ?? null,
      };
    });
    this.applyArenaShape(this.getEffectiveArenaShape(this.lobby.slots[0].characterId));
    this.wave = saved.wave;
    this.runTimeSec = saved.runTimeSec;
    this.totalKills = saved.totalKills;
    this.seedSplitCursor = saved.seedSplitCursor;
    this.isEndless = saved.isEndless;
    this.recentUnlocks = [];
    this.isNewBestWave = false;
    this.players = saved.players.map((sp) => {
      const p = this.createPlayerState(sp.slot, sp.characterId, null);
      p.weapons = sp.weapons.map((w) => ({
        uid: uid(),
        id: w.id,
        tier: w.tier,
        angle: 0,
        cooldownTimer: 0.25,
        recoil: 0,
        swingProgress: 0,
        swingDir: 1,
        shotCounter: 0,
      }));
      p.itemCounts = { ...sp.items };
      p.structureCounts = { ...sp.structures };
      p.levelUpBonus = { ...sp.permMods };
      p.architectTurret = sp.architectTurret ? { ...sp.architectTurret, items: { ...sp.architectTurret.items } } : null;
      p.bannedIds = [...(sp.bannedIds ?? [])];
      p.seeds = sp.seeds;
      p.bagSeeds = sp.bagSeeds;
      p.level = sp.level;
      p.xp = sp.xp;
      p.xpToNext = sp.xpToNext;
      p.kills = sp.kills;
      p.damageTaken = sp.damageTaken;
      p.pendingLevelUps = sp.pendingLevelUps;
      p.shopOffers = sp.shopOffers.map((o) => ({ ...o }));
      p.shopRerollCost = sp.shopRerollCost;
      p.levelUpRerollCost = sp.levelUpRerollCost;
      p.tempWaveMeleeBonus = sp.tempWaveMeleeBonus;
      p.vampireHpGained = sp.vampireHpGained;
      p.dodgesCount = sp.dodgesCount;
      p.gymMuscleStage = sp.gymMuscleStage;
      p.mechStage = sp.mechStage;
      p.souls = sp.souls ?? 0;
      p.totalSoulsEarned = sp.totalSoulsEarned ?? 0;
      p.necroFamily = sp.necroFamily ?? null;
      this.recalcPlayerStats(p);
      p.hp = clamp(sp.hp, 1, p.stats.maxHp);
      p.alive = true;
      return p;
    });
    if (saved.phase === 'BETWEEN_WAVES') {
      this.openBetweenWaves(true);
    } else {
      this.startWave(saved.wave);
    }
    this.showToast(`Resumed Wave ${saved.wave}`);
    this.emitSnapshot();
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
      const startTier: WeaponTier = this.lobby.mode === 'boss_rush' ? 4 : 1;
      if (def.chaosWaveShift) {
        for (let k = 0; k < 2; k++) {
          const rw = WEAPONS[Math.floor(Math.random() * WEAPONS.length)];
          weapons.push({ uid: uid(), id: rw.id, tier: startTier, angle: 0, cooldownTimer: 0.25, recoil: 0, swingProgress: 0, swingDir: 1, shotCounter: 0 });
        }
      } else if (startingWeapon) {
        weapons.push({ uid: uid(), id: startingWeapon, tier: startTier, angle: 0, cooldownTimer: 0.25, recoil: 0, swingProgress: 0, swingDir: 1, shotCounter: 0 });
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
      seeds: 24,
      bagSeeds: 0,
      level: 1,
      xp: 0,
      xpToNext: getXpForLevel(1, 1),
      gymMuscleStage: 0,
      gymSmashTriggered: false,
      mechRightArmAngle: 0,
      bannedIds: [],
      funAbilityId: null,
      vsTeam: slot,
      vsRoundWins: 0,
      vsDraftLevelsRemaining: 0,
      vsWeaponChoices: [],
      vsPickedWeapon: false,
      vsFunShopOffers: [],
      vsFunShopPicked: false,
      vsIsRoundWinner: false,
      vsReady: false,
      frozenTimer: 0,
      confusedTimer: 0,
      confuseDirAngle: 0,
      confuseStepTimer: 0,
    };
  }

  private getStructuresCount(p: PlayerState): number {
    return Object.values(p.structureCounts).reduce((a, b) => a + b, 0);
  }

  private recalcPlayerStats(p: PlayerState) {
    const prevMax = p.stats.maxHp;
    const ratio = prevMax > 0 ? p.hp / prevMax : 1;
    const isBonusMode =
      this.lobby.mode === 'blob_madness' ||
      this.lobby.mode === 'mirror_arena' ||
      this.lobby.mode === 'junkyard' ||
      this.lobby.mode === 'gym';
    const isVsMode = this.lobby.mode === 'vs';
    p.stats = computePlayerStats(p.characterId, p.levelUpBonus, p.itemCounts, {
      wave: this.wave,
      teamLevel: p.level,
      weapons: p.weapons,
      structuresCount: this.getStructuresCount(p),
      tempWaveMeleeBonus: p.tempWaveMeleeBonus,
      vampireHpGained: p.vampireHpGained,
      hpRatio: ratio,
      waveProgressionMult: isBonusMode ? 2 : 1,
      maxOutScaling: isVsMode,
    });
    // Gym Bro Cat cumulative wave-based muscle growth (2x faster in bonus modes; maxed in VS!)
    if (CHARACTER_MAP[p.characterId].gymMuscle) {
      const effWave = isVsMode ? 20 : isBonusMode ? Math.min(20, 1 + Math.max(0, this.wave - 1) * 2) : this.wave;
      const stage = getGymMuscleStage(effWave);
      p.gymMuscleStage = stage;
      const bonus = getGymMuscleBonuses(stage);
      p.stats.damagePct += bonus.damagePct;
      p.stats.moveSpeedPct += bonus.moveSpeedPct;
      p.bodyScale = 1 + stage * 0.11;
      p.radius = Math.round(21 * p.bodyScale);
    }
    // Unique Danger 0–5 Realm Passive Rules
    if (this.lobby.mode === 'standard') {
      if (this.danger === 1) p.stats.critChance += 10;          // Amber Bramblewood: +10% Crit
      else if (this.danger === 2) p.stats.elementalDmg = Math.round(p.stats.elementalDmg * 1.2 + 1); // Cinder Bog: +20% Elem
      else if (this.danger === 3) p.stats.attackSpeedPct += 15; // Volt Foundry: +15% Atk Spd
    }
    // VS MODE: +2000% Max HP (21× base HP) LOCKED inside recalcPlayerStats so it NEVER resets!
    if (this.lobby.mode === 'vs') {
      p.stats.maxHp = Math.round(p.stats.maxHp * 21);
    }
    if (p.stats.maxHp > prevMax && p.alive) p.hp += p.stats.maxHp - prevMax;
    p.hp = Math.min(p.stats.maxHp, p.hp);
    if (p.stats.moveSpeedPct >= 45 && !this.save.highSpeedReached) {
      this.save.highSpeedReached = true;
      this.checkUnlocks(Math.max(0, this.wave - 1), false);
    }
    if (p.characterId !== 'hypersonic' && p.stats.moveSpeedPct > this.save.maxSpeedPctReached) {
      this.save.maxSpeedPctReached = p.stats.moveSpeedPct;
      if (this.save.maxSpeedPctReached >= 60) {
        this.checkUnlocks(Math.max(0, this.wave - 1), false);
      }
    }
    const tier2Count = p.weapons.filter((w) => w.tier >= 2).length;
    if (tier2Count > this.save.maxTier2Weapons) {
      this.save.maxTier2Weapons = tier2Count;
      this.checkUnlocks(Math.max(0, this.wave - 1), false);
    }
  }

  startGame() {
    soundEngine.unlock();
    // Starting any new run deletes the old saved run for this save slot
    if (this.save.savedRun) {
      this.save.savedRun = null;
      persistSaveData(this.save);
    }
    this.danger = this.lobby.danger;
    this.applyArenaShape(this.getEffectiveArenaShape(this.lobby.slots[0].characterId));

    this.wave = 1;
    this.vsRound = 1;
    this.vsWinnerText = '';
    this.vsLastRoundWinners = [];
    this.bananaPeels = [];
    this.isEndless = false;
    this.runTimeSec = 0;
    this.totalKills = 0;
    this.level = 1;
    this.xp = 0;
    this.xpToNext = getXpForLevel(1, 1);
    this.seeds = 24;
    this.bagSeeds = 0;
    this.seedSplitCursor = 0;
    this.recentUnlocks = [];
    this.isNewBestWave = false;
    this.toastText = null;
    this.toastTimer = 0;

    this.players = [];
    for (let i = 0; i < this.lobby.playerCount; i++) {
      const slotCfg = this.lobby.slots[i];
      const ps = this.createPlayerState(
        i as PlayerSlotIndex,
        slotCfg.characterId,
        this.lobby.mode === 'vs' ? null : slotCfg.startingWeapon
      );
      ps.seeds = 24;
      ps.bagSeeds = 0;
      ps.level = 1;
      ps.xp = 0;
      ps.xpToNext = getXpForLevel(1, 1);
      ps.vsTeam =
        this.lobby.mode === 'vs' && this.lobby.vsFormat !== 'brawl'
          ? this.lobby.customTeams[i] ?? (i < 2 ? 0 : 1)
          : i;
      this.players.push(ps);
    }

    if (this.lobby.mode === 'vs') {
      if (this.players.length < 2) {
        this.showToast('VS Mode needs at least 2 players!');
        this.emitSnapshot();
        return;
      }
      // VS Mode simultaneous draft: 10 Tier III-IV level-ups per player first!
      for (const p of this.players) {
        p.weapons = [];
        p.vsDraftLevelsRemaining = 10;
        p.vsPickedWeapon = false;
        p.vsReady = false;
        p.levelUpChoices = this.rollLevelUpChoices(p, 3);
      }
      this.phase = 'VS_DRAFT_LEVELS';
      soundEngine.setMusicMode('off');
      this.emitSnapshot();
      return;
    }

    this.startWave(1);
  }

  private rollVsWeaponChoices(p: PlayerState): WeaponId[] {
    const def = CHARACTER_MAP[p.characterId];
    // Brewster + 3 new Exclusive-Shop characters strictly draft only their 4 signature weapons!
    if (def.isBrewster) {
      return [...BREWSTER_POTION_IDS];
    }
    if (def.isExclusiveShop) {
      return WEAPONS.filter((w) => w.exclusiveTo === def.id).map((w) => w.id);
    }
    const exclusives = WEAPONS.filter((w) => w.exclusiveTo === def.id).map((w) => w.id);
    const pool = WEAPONS.filter(
      (w) => !w.exclusiveTo && (!def.onlyMelee || w.kind === 'melee')
    );
    const copy = [...(pool.length > 0 ? pool : WEAPONS.filter((w) => !w.exclusiveTo))];
    const chosen: WeaponId[] = [...exclusives];
    while (chosen.length < 8 && copy.length > 0) {
      const idx = Math.floor(Math.random() * copy.length);
      const id = copy.splice(idx, 1)[0].id;
      if (!chosen.includes(id)) chosen.push(id);
    }
    return chosen;
  }

  pickVsDraftLevel(slot: PlayerSlotIndex, choiceId: string) {
    const p = this.players[slot];
    if (!p || this.phase !== 'VS_DRAFT_LEVELS' || p.vsDraftLevelsRemaining <= 0) return;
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
    p.vsDraftLevelsRemaining = Math.max(0, p.vsDraftLevelsRemaining - 1);
    p.level += 1;
    if (p.vsDraftLevelsRemaining > 0) {
      p.levelUpChoices = this.rollLevelUpChoices(p, 3);
    } else {
      p.levelUpChoices = [];
      p.vsWeaponChoices = this.rollVsWeaponChoices(p);
    }
    if (this.players.every((pl) => pl.vsDraftLevelsRemaining <= 0)) {
      this.phase = 'VS_DRAFT_WEAPON';
      for (const pl of this.players) {
        if (pl.vsWeaponChoices.length === 0) pl.vsWeaponChoices = this.rollVsWeaponChoices(pl);
      }
    }
    this.emitSnapshot();
  }

  pickVsWeapon(slot: PlayerSlotIndex, weaponId: WeaponId) {
    const p = this.players[slot];
    if (!p || this.phase !== 'VS_DRAFT_WEAPON' || p.vsPickedWeapon) return;
    soundEngine.unlock();
    soundEngine.playMerge();
    const def = CHARACTER_MAP[p.characterId];
    if (def.maxWeapons > 0) {
      p.weapons = [
        { uid: uid(), id: weaponId, tier: 4, angle: 0, cooldownTimer: 0.2, recoil: 0, swingProgress: 0, swingDir: 1, shotCounter: 0 },
      ];
    }
    p.vsPickedWeapon = true;
    this.recalcPlayerStats(p);
    p.hp = p.stats.maxHp;
    if (this.players.every((pl) => pl.vsPickedWeapon)) {
      this.startVsRound(1);
    } else {
      this.emitSnapshot();
    }
  }

  private rollFunShopOffers(): FunAbilityId[] {
    const chosen: FunAbilityId[] = [];
    const t2 = FUN_ABILITIES.filter((a) => a.tier === 2);
    const t3 = FUN_ABILITIES.filter((a) => a.tier === 3);
    const t4 = FUN_ABILITIES.filter((a) => a.tier === 4);
    let safety = 0;
    while (chosen.length < 3 && safety < 40) {
      safety++;
      const r = Math.random();
      const pool = r < 0.14 ? t4 : r < 0.48 ? t3 : t2;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (!chosen.includes(pick.id)) chosen.push(pick.id);
    }
    return chosen;
  }

  pickVsFunAbility(slot: PlayerSlotIndex, abilityId: FunAbilityId) {
    const p = this.players[slot];
    if (!p || this.phase !== 'VS_CARNIVAL_SHOP' || !p.vsIsRoundWinner || p.vsFunShopPicked) return;
    soundEngine.unlock();
    soundEngine.playUnlock();
    p.funAbilityId = abilityId;
    p.vsFunShopPicked = true;
    p.vsReady = true;
    const winnersDone = this.players.filter((pl) => pl.vsIsRoundWinner).every((pl) => pl.vsFunShopPicked);
    if (winnersDone && this.players.every((pl) => pl.vsReady || !pl.vsIsRoundWinner)) {
      this.startVsRound(this.vsRound + 1);
    } else {
      this.emitSnapshot();
    }
  }

  startNextVsRound() {
    if (this.phase !== 'VS_CARNIVAL_SHOP') return;
    soundEngine.unlock();
    this.startVsRound(this.vsRound + 1);
  }

  private startVsRound(roundNum: number) {
    this.vsRound = roundNum;
    this.wave = roundNum;
    this.phase = 'PLAYING';
    this.isBossWave = false;
    this.waveDuration = 75;
    this.waveTimeLeft = 75;
    this.vsRoundEndDelay = 0;
    this.enemies = [];
    this.realmSummons = [];
    this.illusions = [];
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
    this.bananaPeels = [];
    this.vsTimeStopTimer = 0;
    this.vsTimeStopOwner = -1;
    this.applyArenaShape('colosseum');
    for (const p of this.players) {
      p.alive = true;
      this.recalcPlayerStats(p);
      p.hp = p.stats.maxHp;
      p.shieldHp = 0;
      p.invulnTimer = 0.7;
      p.frozenTimer = 0;
      p.confusedTimer = 0;
      p.morphBossId = null;
      p.morphTimer = 0;
      p.morphUsedThisWave = false;
      p.dashCooldownTimer = 0;
      p.vsReady = false;
      p.vsFunShopPicked = false;
      const fa = p.funAbilityId ? FUN_ABILITY_MAP[p.funAbilityId] : null;
      p.dashCooldown = fa ? fa.cooldown : 1.75;
      p.mechStage = 4; // Maxed out in VS Mode!
      p.skyFlightReady = true;
      p.skyFlightTimer = 0;
      p.gymMuscleStage = getGymMuscleStage(20); // Maxed out in VS Mode!
      p.gymSmashTriggered = false;
      p.fueledTimer = 0;
      p.burnTimer = 0;
      p.burnIsDouble = false;
      p.burnTickAccum = 0;
      if (CHARACTER_MAP[p.characterId].isNecromancer) {
        const { skullSum, scytheSum, family } = this.getNecroWeaponTierSums(p);
        const ironKeys = p.itemCounts['iron_gate_key'] ?? 0;
        const skLv = this.getEffectiveNecroMasteryLv(skullSum);
        const scLv = this.getEffectiveNecroMasteryLv(scytheSum);
        const skCost = getNecroSummonCost('skull', skLv, ironKeys);
        const scCost = getNecroSummonCost('scythe', scLv, ironKeys);
        const targetCost =
          family === 'skull' ? skCost : family === 'scythe' ? scCost : Math.max(skCost, scCost);
        p.souls = targetCost * 6;
        p.necroSummonCd = 0;
      }
    }
    this.positionPlayersForWaveStart();
    this.deployWaveSummonsAndStructures();
    soundEngine.setMusicMode('vs');
    this.showToast(`VS Round ${roundNum} / ${VS_MAX_ROUNDS} — Fight!`);
    this.emitSnapshot();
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
    const isVs = this.lobby.mode === 'vs';
    const spread = count === 1 ? 0 : 72;
    this.players.forEach((p, idx) => {
      if (count === 1) {
        p.x = cx;
        p.y = cy;
      } else if (isVs) {
        const rx = cx * 0.72;
        const ry = cy * 0.72;
        let ang = -Math.PI / 2 + (Math.PI * 2 * idx) / count;
        if (count === 2) {
          ang = idx === 0 ? Math.PI : 0; // Left vs Right
        } else if (count === 3) {
          ang = idx === 0 ? -Math.PI / 2 : idx === 1 ? Math.PI * 0.8 : Math.PI * 0.2; // Top, Bottom-Left, Bottom-Right
        } else if (count === 4) {
          // Match 4P layout: P1 top-left, P2 bottom-left, P3 top-right, P4 bottom-right
          ang = idx === 0 ? -Math.PI * 0.75 : idx === 1 ? Math.PI * 0.75 : idx === 2 ? -Math.PI * 0.25 : Math.PI * 0.25;
        }
        const pos = this.clampToArena(cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry, p.radius);
        p.x = pos.x;
        p.y = pos.y;
        p.facing = pos.x <= cx ? 1 : -1;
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
    const isBonusMode =
      this.lobby.mode === 'blob_madness' ||
      this.lobby.mode === 'mirror_arena' ||
      this.lobby.mode === 'junkyard' ||
      this.lobby.mode === 'gym';
    const isBossRush = this.lobby.mode === 'boss_rush';
    this.isBossWave = isBossRush
      ? true
      : isBonusMode
        ? waveNum === 10 || (this.isEndless && waveNum % 10 === 0)
        : waveNum === 10 || waveNum === 20 || (this.isEndless && waveNum % 10 === 0);
    const timeMult = CHARACTER_MAP[this.players[0]?.characterId ?? 'melon_cat'].waveDurationMult ?? 1;
    // All boss waves double their countdown timer (W10 & W20 already doubled in getWaveDuration)
    const bossTimeMult = this.isBossWave && waveNum !== 10 && waveNum !== 20 ? 2 : 1;
    this.waveDuration = getWaveDuration(waveNum, timeMult) * bossTimeMult;
    this.waveTimeLeft = this.waveDuration;
    this.phase = 'PLAYING';
    this.enemies = [];
    this.illusions = [];
    this.pools = [];
    this.beams = [];
    this.realmSummons = [];
    this.beatPulses = [];
    this.soulDrainTethers = [];
    this.delayedSlashes = [];
    this.delayedMortars = [];
    this.telegraphs = [];
    this.projectiles = [];
    this.slashes = [];
    this.pickups = [];
    this.particles = [];
    this.texts = [];
    this.chronoEchoes = [];
    this.dangerHazards = [];
    this.dangerHazardSpawnTimer = this.lobby.mode === 'standard' ? 2.8 : 999;
    this.spawnTimer = 0.45;
    this.bossSpawnedThisWave = false;
    this.eliteSpawnedThisWave = false;

    for (const p of this.players) {
      const def = CHARACTER_MAP[p.characterId];
      // Reset Final Melon morph cleanly each wave
      if (p.morphBossId) {
        p.morphBossId = null;
        p.morphTimer = 0;
        p.morphLaserTimer = 0;
        p.bodyScale = p.morphPreScale ?? 1;
        p.radius = p.morphPreRadius ?? 21;
        this.recalcPlayerStats(p);
        p.hp = p.stats.maxHp;
      }
      p.morphUsedThisWave = false;
      if (def.chaosWaveShift) {
        const keys: StatKey[] = ['damagePct', 'attackSpeedPct', 'critChance', 'moveSpeedPct', 'armor', 'harvest', 'curse'];
        const rk = keys[Math.floor(Math.random() * keys.length)];
        const bonus = rk === 'armor' ? 2 : 7;
        p.levelUpBonus[rk] = (p.levelUpBonus[rk] ?? 0) + bonus;
      }
      // THE NEW MECH progressive wave evolutions (2x faster in 10-wave bonus modes; keep Stage 4 locked in VS mode!)
      if (def.isNewMech && this.lobby.mode !== 'vs') {
        const prevStage = p.mechStage ?? 1;
        const effMechWave = isBonusMode ? Math.min(20, 1 + Math.max(0, waveNum - 1) * 2) : waveNum;
        const nextStage: 1 | 2 | 3 | 4 =
          effMechWave >= 15 ? 4 : effMechWave >= 10 ? 3 : effMechWave >= 5 ? 2 : 1;
        p.mechStage = nextStage;
        p.skyFlightReady = nextStage >= 3;
        p.skyFlightTimer = 0;
        p.skyFlightBombTimer = 0;
        p.mechPunchTimer = 0.15;
        p.mechLeftGunTimer = 0.35;
        p.mechShoulderTimer = 1.2;
        p.mechEmpTimer = 2.6;
        p.mechRocketTimer = 1.8;
        if (nextStage > prevStage) {
          if (nextStage === 2) {
            this.showToast(`P${p.slot + 1} New Mech unlocked Left Cannon & Shoulder Lasers!`);
          } else if (nextStage === 3) {
            this.showToast(`P${p.slot + 1} New Mech unlocked Sky Flight & EMP Pulse!`);
          } else if (nextStage === 4) {
            this.showToast(`P${p.slot + 1} New Mech unlocked Helmet & Rocket Pods!`);
          }
          soundEngine.playUnlock();
        }
      }
      // Gym Bro Cat wave muscle milestone check (2x faster in bonus modes) & mid-round smash reset
      if (def.gymMuscle) {
        const prevM = p.gymMuscleStage ?? 0;
        const effGymWave = isBonusMode ? Math.min(20, 1 + Math.max(0, waveNum - 1) * 2) : waveNum;
        const nextM = getGymMuscleStage(effGymWave);
        p.gymMuscleStage = nextM;
        p.gymSmashTriggered = false;
        this.recalcPlayerStats(p);
        if (nextM > prevM) {
          const b = getGymMuscleBonuses(nextM);
          this.showToast(
            `P${p.slot + 1} MUSCLE UP: ${b.label}! (+${b.damagePct}% Dmg${b.moveSpeedPct < 0 ? `, ${b.moveSpeedPct}% Spd` : ''})`
          );
          soundEngine.playUnlock();
        }
      }
      p.grabbedTimer = 0;
      p.thrownTimer = 0;
      p.fueledTimer = 0;
      p.burnTimer = 0;
      p.burnIsDouble = false;
      p.burnTickAccum = 0;
      p.cursedTimer = 0;
      p.starMarkedTimer = 0;
      p.slaggedTimer = 0;
      p.sporedTimer = 0;
      p.reactionCooldown = 0;
      p.sporeTickAccum = 0;
      p.soulBoundTimer = 0;
      p.witherTimer = 0;
      p.witherAmount = 0;
      if (def.isNecromancer) {
        const startBonus = 4 * (p.itemCounts['cracked_soul_jar'] ?? 0) + (waveNum === 1 ? 6 : 0);
        if (startBonus > 0) {
          p.souls = (p.souls ?? 0) + startBonus;
          p.totalSoulsEarned = (p.totalSoulsEarned ?? 0) + startBonus;
        }
      }
    }

    this.positionPlayersForWaveStart();
    this.deployWaveSummonsAndStructures();

    if (this.isBossWave) {
      // SOLO 1v1 BOSS WAVE: Boss is the ONLY enemy on the map!
      soundEngine.setMusicMode(this.getActiveWaveMusicMode());
      this.spawnBoss();
    } else {
      soundEngine.setMusicMode(this.getActiveWaveMusicMode());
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

  private openBetweenWaves(preserveExistingOffers = false) {
    this.phase = 'BETWEEN_WAVES';
    const featuredTheme = this.players
      .map((pl) => CHARACTER_MAP[pl.characterId]?.exclusiveShopTheme)
      .find(Boolean);
    soundEngine.setMusicMode(
      featuredTheme === 'graveyard'
        ? 'grave_shop'
        : featuredTheme === 'starlight'
          ? 'shop_starlight'
          : featuredTheme === 'forge'
            ? 'shop_forge'
            : featuredTheme === 'fungal'
              ? 'shop_fungal'
              : 'off'
    );
    for (const p of this.players) {
      if (!preserveExistingOffers) {
        p.levelUpRerollCost = this.getRerollCost(p, 3 + Math.floor(this.wave * 0.75));
        p.shopRerollCost = this.getRerollCost(p, 5 + Math.floor(this.wave * 0.9));
        // Preserve locked offers across waves
        p.shopOffers = this.rollShopOffers(p, true);
      }
      if (p.pendingLevelUps > 0 && p.levelUpChoices.length === 0) {
        p.levelUpChoices = this.rollLevelUpChoices(p);
      }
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
    if (p.seeds < p.levelUpRerollCost) return;
    soundEngine.unlock();
    soundEngine.playDash();
    p.seeds -= p.levelUpRerollCost;
    p.levelUpRerollCost += 2;
    p.levelUpChoices = this.rollLevelUpChoices(p);
    this.emitSnapshot();
  }

  buyOffer(slot: PlayerSlotIndex, offerUid: string) {
    const p = this.players[slot];
    if (!p || this.phase !== 'BETWEEN_WAVES') return;
    const offer = p.shopOffers.find((o) => o.uid === offerUid);
    if (!offer || offer.purchased || p.seeds < offer.price) return;
    const charDef = CHARACTER_MAP[p.characterId];
    soundEngine.unlock();

    if (offer.kind === 'architect_item') {
      if (!p.architectTurret) return;
      const arch = ARCHITECT_ITEM_MAP[offer.refId as ArchitectItemId];
      if (!arch) return;
      const owned = p.architectTurret.items[arch.id] ?? 0;
      if (arch.maxCount !== undefined && owned >= arch.maxCount) return;
      p.seeds -= offer.price;
      const t = p.architectTurret;
      t.items[arch.id] = owned + 1;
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
      p.seeds -= offer.price;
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
      if (charDef.isNecromancer) {
        const fam: 'skull' | 'scythe' | null =
          wId === 'skull_of_the_undead' ? 'skull' : wId === 'the_scythe' ? 'scythe' : null;
        if (!fam) return;
        const { family } = this.getNecroWeaponTierSums(p);
        if (family && family !== fam) {
          this.showToast(`Necromancer locked to ${family === 'skull' ? 'Skull of the Undead' : 'The Scythe'}!`);
          return;
        }
        p.necroFamily = fam;
      }

      const matchIdx = p.weapons.findIndex((w) => w.id === wId && w.tier === offer.tier && w.tier < 4);
      if (p.weapons.length >= charDef.maxWeapons) {
        if (matchIdx === -1) return;
        p.seeds -= offer.price;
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
        p.seeds -= offer.price;
        p.weapons.push({ uid: uid(), id: wId, tier: offer.tier, angle: 0, cooldownTimer: 0.2, recoil: 0, swingProgress: 0, swingDir: 1, shotCounter: 0 });
        offer.purchased = true;
        offer.locked = false;
        soundEngine.playBuy();
      }
      this.recalcPlayerStats(p);
    } else {
      const item = ITEM_MAP[offer.refId];
      if (!item) return;
      p.seeds -= offer.price;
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

  toggleBanOffer(slot: PlayerSlotIndex, offerUid: string) {
    const p = this.players[slot];
    if (!p || this.phase !== 'BETWEEN_WAVES') return;
    const offer = p.shopOffers.find((o) => o.uid === offerUid);
    if (!offer || offer.purchased) return;
    const banKey = `${offer.kind}:${offer.refId}`;
    if (p.bannedIds.includes(banKey)) return;
    if (p.bannedIds.length >= SHOP_BAN_LIMIT) {
      this.showToast(`P${slot + 1} reached ban limit (${SHOP_BAN_LIMIT}/${SHOP_BAN_LIMIT})`);
      this.emitSnapshot();
      return;
    }
    soundEngine.unlock();
    p.bannedIds.push(banKey);
    offer.locked = false;
    // Immediately replace banned slot with a fresh allowed offer
    const replacement = this.rollShopOffers(p, true).find(
      (r) => !p.shopOffers.some((ex) => ex.uid === r.uid) && !p.bannedIds.includes(`${r.kind}:${r.refId}`)
    );
    if (replacement) {
      const idx = p.shopOffers.findIndex((o) => o.uid === offerUid);
      if (idx !== -1) p.shopOffers[idx] = replacement;
    }
    const label =
      offer.kind === 'weapon'
        ? WEAPON_MAP[offer.refId as WeaponId]?.name
        : offer.kind === 'structure'
          ? STRUCTURE_MAP[offer.refId as StructureId]?.name
          : offer.kind === 'architect_item'
            ? ARCHITECT_ITEM_MAP[offer.refId as ArchitectItemId]?.name
            : ITEM_MAP[offer.refId]?.name;
    this.showToast(`P${slot + 1} banned ${label ?? offer.refId} (${p.bannedIds.length}/${SHOP_BAN_LIMIT})`);
    this.emitSnapshot();
  }

  rerollShop(slot: PlayerSlotIndex) {
    const p = this.players[slot];
    if (!p || this.phase !== 'BETWEEN_WAVES' || p.seeds < p.shopRerollCost) return;
    soundEngine.unlock();
    soundEngine.playDash();
    p.seeds -= p.shopRerollCost;
    // Reroll cost explicitly does NOT use shop inflation!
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
    if (CHARACTER_MAP[p.characterId].isNecromancer && p.weapons.length === 0) {
      p.necroFamily = null;
    }
    const value = getWeaponSellValue(WEAPON_MAP[removed.id], removed.tier);
    p.seeds += value;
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

  private rollLevelUpChoices(p: PlayerState, minTier: WeaponTier = 1): UpgradeChoice[] {
    const rollTier = (): WeaponTier => {
      if (minTier >= 3) {
        return Math.random() < 0.24 ? 4 : 3;
      }
      return this.rollShopTier(p.stats.luck);
    };

    if (CHARACTER_MAP[p.characterId].isArchitect) {
      const pool = [...ARCHITECT_UPGRADE_POOL];
      const chosen: UpgradeChoice[] = [];
      for (let i = 0; i < 4 && pool.length > 0; i++) {
        const idx = Math.floor(Math.random() * pool.length);
        const entry = pool.splice(idx, 1)[0];
        const tier = rollTier();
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

    // Remove HP Regeneration, Luck, Harvesting & Healing Bonus upgrades in VS Mode!
    const pool = STAT_UPGRADE_POOL.filter((entry) =>
      this.lobby.mode === 'vs' ? !VS_BANNED_LEVEL_STATS.has(entry.stat) : true
    );
    const chosen: UpgradeChoice[] = [];
    for (let i = 0; i < 4 && pool.length > 0; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      const entry = pool.splice(idx, 1)[0];
      const tier = rollTier();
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
    const inflation = getShopInflationMult(this.wave);
    const charPriceMult = def.shopPriceMult ?? 1;
    const isBanned = (kind: ShopOffer['kind'], refId: string) => p.bannedIds.includes(`${kind}:${refId}`);
    if (preserveLocked) {
      for (const prev of p.shopOffers) {
        if (prev.locked && !prev.purchased && !isBanned(prev.kind, prev.refId)) offers.push({ ...prev });
      }
    }

    // GRAND ARCHITECT EXCLUSIVE SHOP: 15 turret modules (Dual-Rail Barrel T3 capped at 5, 2x personal cost!)
    if (def.isArchitect) {
      const ownedItems = p.architectTurret?.items ?? {};
      const eligible = ARCHITECT_ITEMS.filter(
        (it) =>
          !isBanned('architect_item', it.id) &&
          (it.maxCount === undefined || (ownedItems[it.id] ?? 0) < it.maxCount)
      );
      const baseList = eligible.length > 0 ? eligible : ARCHITECT_ITEMS.filter((it) => it.tier === 1);
      while (offers.length < 4) {
        const desiredTier = this.rollShopTier(p.stats.luck);
        const tierPool = baseList.filter((it) => it.tier === desiredTier);
        const fallback = tierPool.length > 0 ? tierPool : baseList.filter((it) => it.tier <= Math.max(1, desiredTier));
        const finalPool = fallback.length > 0 ? fallback : baseList;
        const pick = finalPool[Math.floor(Math.random() * finalPool.length)] ?? ARCHITECT_ITEMS[0];
        const price = Math.max(8, Math.round(pick.basePrice * inflation * charPriceMult));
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

    const hasRealmShop = Boolean(def.exclusiveShopTheme);
    const necroState = def.isNecromancer ? this.getNecroWeaponTierSums(p) : null;
    const allowedWeapons =
      def.maxWeapons === 0
        ? []
        : def.isNecromancer
          ? WEAPONS.filter((w) => {
              if (w.exclusiveTo !== 'necromancer' || isBanned('weapon', w.id)) return false;
              if (necroState?.family === 'skull') return w.id === 'skull_of_the_undead';
              if (necroState?.family === 'scythe') return w.id === 'the_scythe';
              return w.id === 'skull_of_the_undead' || w.id === 'the_scythe';
            })
          : def.isBrewster
            ? WEAPONS.filter((w) => BREWSTER_POTION_IDS.includes(w.id) && !isBanned('weapon', w.id))
            : def.isExclusiveShop
              ? WEAPONS.filter((w) => w.exclusiveTo === def.id && !isBanned('weapon', w.id))
              : WEAPONS.filter(
                  (w) =>
                    (!w.exclusiveTo || w.exclusiveTo === def.id) &&
                    (!def.onlyMelee || w.kind === 'melee') &&
                    !isBanned('weapon', w.id)
                );

    const allowedStructures = hasRealmShop ? [] : STRUCTURES.filter((st) => !isBanned('structure', st.id));

    const weaponProb = allowedWeapons.length > 0 ? (hasRealmShop ? 0.38 : 0.44) : 0;
    const structureProb =
      this.wave < 1 || allowedStructures.length === 0
        ? 0
        : allowedWeapons.length > 0
          ? Math.min(0.36, 0.18 + engWeaponCount * 0.055 + ownedStructureCount * 0.035 + (hasEngSynergy ? 0.06 : 0))
          : Math.min(0.58, 0.24 + ownedStructureCount * 0.05 + (hasEngSynergy ? 0.1 : 0));
    const affinityChance =
      p.weapons.length > 0 || hasRealmShop ? Math.min(0.75, (hasRealmShop ? 0.45 : 0.24) + p.weapons.length * 0.085) : 0;

    while (offers.length < 4) {
      const tier = this.rollShopTier(p.stats.luck);
      const roll = Math.random();
      const canWeapon = allowedWeapons.length > 0 && roll < weaponProb;
      const canStructure = !canWeapon && allowedStructures.length > 0 && roll < weaponProb + structureProb && this.wave >= 1;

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
            const realmBoost = hasRealmShop && candidate.exclusiveTo === def.id ? 4.5 : 0;
            const weight = exact * 3.0 + sharedClasses * 1.25 + realmBoost;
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
          Math.round(getWeaponPrice(chosen, tier) * inflation * (def.weaponPriceMult ?? 1) * charPriceMult)
        );
        offers.push({ uid: uid(), kind: 'weapon', refId: chosen.id, tier, price, locked: false, purchased: false });
      } else if (canStructure) {
        const st = allowedStructures[Math.floor(Math.random() * allowedStructures.length)];
        const discount = def.structureDiscount ? 0.7 : 1;
        const price = Math.max(
          6,
          Math.round(st.basePrice * inflation * discount * (def.itemPriceMult ?? 1) * charPriceMult)
        );
        offers.push({ uid: uid(), kind: 'structure', refId: st.id, tier: st.tier, price, locked: false, purchased: false });
      } else if (hasRealmShop) {
        // STRICT Four-Realm Shop: ONLY this character's 10 exclusive items!
        const allRealmItems = [...REGULAR_ITEMS, ...TIER_4_SCALING_ITEMS].filter((it) => it.exclusiveTo === def.id);
        const unbannedRealmItems = allRealmItems.filter((it) => !isBanned('item', it.id));
        const basePool = unbannedRealmItems.length > 0 ? unbannedRealmItems : allRealmItems;
        const tierMatches = basePool.filter((it) => it.tier === tier);
        const itemPool = tierMatches.length > 0 ? tierMatches : basePool;
        const item = itemPool[Math.floor(Math.random() * itemPool.length)];
        const price = Math.max(
          5,
          Math.round(item.basePrice * inflation * (def.itemPriceMult ?? 1) * charPriceMult)
        );
        offers.push({ uid: uid(), kind: 'item', refId: item.id, tier: item.tier, price, locked: false, purchased: false });
      } else {
        // Respect exclusiveTo (e.g. Trickster's 3 Confusion items!) and player bans
        const allowedForTier = (tier === 4 ? TIER_4_SCALING_ITEMS : REGULAR_ITEMS.filter((it) => it.tier === tier)).filter(
          (it) => (!it.exclusiveTo || it.exclusiveTo === def.id) && !isBanned('item', it.id)
        );
        const fallbackPool = REGULAR_ITEMS.filter(
          (it) => it.tier === 1 && (!it.exclusiveTo || it.exclusiveTo === def.id) && !isBanned('item', it.id)
        );
        const itemPool = allowedForTier.length > 0 ? allowedForTier : fallbackPool.length > 0 ? fallbackPool : REGULAR_ITEMS;
        const item = itemPool[Math.floor(Math.random() * itemPool.length)];
        const price = Math.max(
          5,
          Math.round(item.basePrice * inflation * (def.itemPriceMult ?? 1) * charPriceMult)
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
    if (this.lobby.mode === 'vs') {
      if (this.vsTimeStopTimer > 0) {
        this.vsTimeStopTimer = Math.max(0, this.vsTimeStopTimer - dt);
        if (this.vsTimeStopTimer === 0) this.vsTimeStopOwner = -1;
      }
      for (const p of alivePlayers) {
        const frozen = this.vsTimeStopTimer > 0 && p.slot !== this.vsTimeStopOwner;
        if (!frozen) {
          this.updatePlayer(p, dt);
          this.updatePlayerWeapons(p, dt);
        }
      }
      this.updateSummons(dt);
      this.updateRealmSummons(dt);
      this.updateStructures(dt);
      this.updateLandmines(dt);
      this.updatePools(dt);
      this.updateBeams(dt);
      this.updateDelayedSlashes(dt);
      this.updateDelayedMortars(dt);
      this.updateIllusions(dt);
      this.updateBananaPeels(dt);
      this.updateProjectiles(dt);
      this.updateSlashes(dt);
      this.updateParticles(dt);
      this.updateTexts(dt);

      const aliveTeams = new Set(alivePlayers.map((p) => p.vsTeam));
      const totalTeams = new Set(this.players.map((p) => p.vsTeam));
      if (totalTeams.size >= 2 && (aliveTeams.size <= 1 || this.waveTimeLeft <= 0)) {
        this.vsRoundEndDelay += dt;
        if (this.vsRoundEndDelay >= 0.85) {
          this.finishVsRound(alivePlayers);
        }
      } else {
        this.vsRoundEndDelay = 0;
      }
      this.snapshotTimer += dt;
      if (this.snapshotTimer >= 0.08) {
        this.snapshotTimer = 0;
        this.emitSnapshot();
      }
      return;
    }

    if (alivePlayers.length === 0) {
      this.triggerGameOver();
      return;
    }

    for (const p of alivePlayers) {
      this.updatePlayer(p, dt);
      this.updatePlayerWeapons(p, dt);
    }

    this.updateSummons(dt);
    this.updateRealmSummons(dt);
    this.updateStructures(dt);
    this.updateLandmines(dt);
    this.updatePools(dt);
    this.updateBeams(dt);
    this.updateSignatureEffects(dt);
    this.updateDelayedSlashes(dt);
    this.updateDelayedMortars(dt);
    this.updateIllusions(dt);

    const dangerDef = DANGER_MAP[this.danger];
    if (!this.isBossWave) {
      this.updateSpawning(dt);
      if (
        this.lobby.mode === 'standard' &&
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
    if (this.lobby.mode === 'standard') {
      this.updateDangerHazards(dt);
    }
    // Chrono-Rind Sovereign delayed time-echo blasts
    for (let i = this.chronoEchoes.length - 1; i >= 0; i--) {
      const ec = this.chronoEchoes[i];
      ec.timer -= dt;
      if (ec.timer <= 0) {
        this.spawnRing(ec.x, ec.y, ec.radius, '#ffd166');
        this.spawnRing(ec.x, ec.y, ec.radius * 0.68, '#e11d48');
        this.screenShake = Math.max(this.screenShake, 7);
        soundEngine.playShoot(true);
        for (const pl of this.players) {
          if (pl.alive && Math.hypot(pl.x - ec.x, pl.y - ec.y) <= ec.radius + pl.radius * 0.5) {
            this.damagePlayer(pl, ec.damage, ec.x, ec.y);
          }
        }
        this.chronoEchoes.splice(i, 1);
      }
    }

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
          : this.lobby.mode === 'mirror_arena'
            ? ['shard_imp', 'prism_stalker', 'mirror_orb', 'glass_brute', 'splitter_pane']
            : this.lobby.mode === 'junkyard'
              ? ['sawgear', 'microwave_zapper', 'vacuum_pulser', 'battery_bomb', 'scrap_golem']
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

    // Brotato-style discrete 1 HP regeneration ticks (faster interval per regen point!)
    if (p.stats.hpRegen > 0 && p.hp < p.stats.maxHp) {
      const healMult = Math.max(0.25, 1 + p.stats.healingBonusPct / 100);
      const effRegen = Math.max(0.1, p.stats.hpRegen * healMult);
      const tickInterval = Math.max(0.2, 5.0 / (1 + Math.max(0, effRegen - 1) * 0.25));
      p.regenAccum += dt;
      if (p.regenAccum >= tickInterval) {
        p.regenAccum -= tickInterval;
        this.healPlayer(p, 1, false);
      }
    } else if (p.hp >= p.stats.maxHp) {
      p.regenAccum = 0;
    }

    // Player Fueled & Burning discrete 1s ticks (VS mode / hazards)
    if ((p.fueledTimer ?? 0) > 0) p.fueledTimer = Math.max(0, (p.fueledTimer ?? 0) - dt);
    if ((p.burnTimer ?? 0) > 0) {
      p.burnTimer = Math.max(0, (p.burnTimer ?? 0) - dt);
      p.burnTickAccum = (p.burnTickAccum ?? 0) + dt;
      if (p.burnTickAccum >= 1.0) {
        p.burnTickAccum -= 1.0;
        const bDmg = Math.max(1, Math.round(p.burnDps ?? 4));
        const bColor = p.burnIsDouble ? '#fef08a' : '#ff6e3a';
        soundEngine.playBurnCrackle(Boolean(p.burnIsDouble));
        this.spawnText(p.x, p.y - 32, `-${bDmg} BURN`, bColor, p.burnIsDouble ? 13 : 11);
        p.hp = Math.max(1, p.hp - bDmg);
        if (p.hp <= 1 && this.lobby.mode === 'vs') p.alive = false;
      }
      if (p.burnTimer <= 0) p.burnIsDouble = false;
    }
    if ((p.cursedTimer ?? 0) > 0) p.cursedTimer = Math.max(0, (p.cursedTimer ?? 0) - dt);
    if ((p.starMarkedTimer ?? 0) > 0) p.starMarkedTimer = Math.max(0, (p.starMarkedTimer ?? 0) - dt);
    if ((p.slaggedTimer ?? 0) > 0) p.slaggedTimer = Math.max(0, (p.slaggedTimer ?? 0) - dt);
    if ((p.reactionCooldown ?? 0) > 0) p.reactionCooldown = Math.max(0, (p.reactionCooldown ?? 0) - dt);
    if ((p.sporedTimer ?? 0) > 0) {
      p.sporedTimer = Math.max(0, (p.sporedTimer ?? 0) - dt);
      p.sporeTickAccum = (p.sporeTickAccum ?? 0) + dt;
      if (p.sporeTickAccum >= 1.1) {
        p.sporeTickAccum -= 1.1;
        if (this.lobby.mode === 'vs') {
          p.hp = Math.max(1, p.hp - 3);
          this.spawnText(p.x, p.y - 30, '-3 SPORE', '#2dd4bf', 10);
          if (p.hp <= 1) p.alive = false;
        }
      }
    }

    // 8 SIGNATURE EXPANSION: per-player live mechanics (Solaris Prisms, Bone-DJ dancers, Burrow, Tidal Surge, Crane Dash, Eclipse Lens)
    this.updateSignaturePlayerState(p, def, dt);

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

    // Old Mech grab / thrown physics override
    if ((p.grabbedTimer ?? 0) > 0) {
      p.grabbedTimer = (p.grabbedTimer ?? 0) - dt;
      return;
    }

    if ((p.frozenTimer ?? 0) > 0) {
      p.frozenTimer = Math.max(0, (p.frozenTimer ?? 0) - dt);
      p.vx *= 0.8;
      p.vy *= 0.8;
      return;
    }

    let mv = this.getSlotMoveVector(p.slot);
    if ((p.confusedTimer ?? 0) > 0) {
      p.confusedTimer = Math.max(0, (p.confusedTimer ?? 0) - dt);
      p.confuseStepTimer = (p.confuseStepTimer ?? 0) - dt;
      if (p.confuseStepTimer <= 0) {
        p.confuseStepTimer = 0.35;
        p.confuseDirAngle = Math.random() * Math.PI * 2;
      }
      const ca = p.confuseDirAngle ?? 0;
      mv = { x: Math.cos(ca), y: Math.sin(ca) };
    }
    // Teammates (and Blobit) walking on Blobit's pink slime trail get a strong speed boost!
    let slimeAllyBoost = 1;
    for (const pl of this.pools) {
      if (pl.isSlimeTrail && Math.hypot(p.x - pl.x, p.y - pl.y) <= pl.radius + p.radius * 0.65) {
        const owner = pl.ownerSlot >= 0 ? this.players[pl.ownerSlot] : null;
        if (owner && (this.lobby.mode !== 'vs' || owner.vsTeam === p.vsTeam)) {
          slimeAllyBoost = 1.48;
          break;
        }
      }
    }
    const moveSpeed = 248 * (1 + p.stats.moveSpeedPct / 100) * slimeAllyBoost;
    if ((p.thrownTimer ?? 0) > 0) {
      p.thrownTimer = (p.thrownTimer ?? 0) - dt;
      p.vx = p.thrownVx ?? 0;
      p.vy = p.thrownVy ?? 0;
      const nextX = p.x + p.vx * dt;
      const nextY = p.y + p.vy * dt;
      const clampedT = this.clampToArena(nextX, nextY, p.radius);
      const hitWall = Math.abs(clampedT.x - nextX) > 2 || Math.abs(clampedT.y - nextY) > 2;
      p.x = clampedT.x;
      p.y = clampedT.y;
      if (hitWall) {
        p.thrownTimer = 0;
        this.screenShake = Math.max(this.screenShake, 10);
        this.spawnRing(p.x, p.y, 70, '#ff8243');
        this.damagePlayer(p, 5 + Math.round(this.wave * 0.45), p.x - p.vx, p.y - p.vy);
      }
    } else if (p.dashActiveTimer > 0) {
      p.dashActiveTimer -= dt;
      p.vx = p.dashDirX * moveSpeed * 2.55;
      p.vy = p.dashDirY * moveSpeed * 2.55;
    } else {
      // Danger 4 (Glacier Spire): Slick Permafrost icy drift!
      const traction = this.lobby.mode === 'standard' && this.danger === 4 ? 3.8 : 15;
      p.vx += (mv.x * moveSpeed - p.vx) * Math.min(1, dt * traction);
      p.vy += (mv.y * moveSpeed - p.vy) * Math.min(1, dt * traction);
    }

    if (Math.abs(mv.x) > 0.1) p.facing = mv.x > 0 ? 1 : -1;
    const mag = Math.hypot(p.vx, p.vy);
    if (mag > 12) p.walkAnim += dt * (7 + mag * 0.025);

    if ((p.thrownTimer ?? 0) <= 0) {
      const clamped = this.clampToArena(p.x + p.vx * dt, p.y + p.vy * dt, p.radius);
      p.x = clamped.x;
      p.y = clamped.y;
    }

    // THE NEW MECH: progressive arm/leg/helmet combat & Sky Flight bombing!
    if (def.isNewMech) {
      const stage = p.mechStage ?? 1;
      if ((p.mechPunchAnim ?? 0) > 0) p.mechPunchAnim = Math.max(0, (p.mechPunchAnim ?? 0) - dt * 5.5);

      if ((p.skyFlightTimer ?? 0) > 0) {
        p.skyFlightTimer = Math.max(0, (p.skyFlightTimer ?? 0) - dt);
        p.invulnTimer = Math.max(p.invulnTimer, 0.25);
        p.skyFlightBombTimer = (p.skyFlightBombTimer ?? 0) - dt;
        const hasHelmet = stage >= 4;
        if (p.skyFlightBombTimer <= 0) {
          p.skyFlightBombTimer = hasHelmet ? 0.5 : 1.0;
          const baseBlast = hasHelmet ? 160 : 80;
          const blastRadius = Math.round(baseBlast * (1 + p.stats.aoeBonusPct / 100));
          const bombDmg = Math.max(
            18,
            Math.round(
              (42 + p.stats.rangedDmg * 1.6 + p.stats.meleeDmg * 1.2 + this.wave * 3) *
                (1 + p.stats.damagePct / 100) *
                GLOBAL_PLAYER_DMG_MULT
            )
          );
          this.delayedMortars.push({
            fromPlayer: true,
            ownerSlot: p.slot,
            x: p.x,
            y: p.y,
            radius: blastRadius,
            damage: bombDmg,
            timer: 0.42,
            duration: 0.42,
            color: hasHelmet ? '#ff5c29' : '#ffaa44',
          });
        }
        if (p.skyFlightTimer <= 0) {
          this.spawnRing(p.x, p.y, 110, '#ffaa44');
          this.screenShake = Math.max(this.screenShake, 7);
          this.spawnText(p.x, p.y - 30, 'LANDED!', '#ffe082', 12);
        }
      } else {
        const isVsMode = this.lobby.mode === 'vs';
        const vsRivals = isVsMode ? this.players.filter((o) => o.alive && o.vsTeam !== p.vsTeam) : [];
        const pickNearestTarget = (): { x: number; y: number; radius: number } | null => {
          if (isVsMode) {
            if (vsRivals.length === 0) return null;
            return vsRivals.reduce((a, b) => (distSq(p.x, p.y, a.x, a.y) < distSq(p.x, p.y, b.x, b.y) ? a : b));
          }
          if (this.enemies.length === 0) return null;
          return this.enemies.reduce((a, b) => (distSq(p.x, p.y, a.x, a.y) < distSq(p.x, p.y, b.x, b.y) ? a : b));
        };
        const hasTargets = isVsMode ? vsRivals.length > 0 : this.enemies.length > 0;

        // W1+: Right Mechanical Arm — fast punch aiming directly at nearest enemy OR VS rival!
        const nearestR = pickNearestTarget();
        if (nearestR) {
          p.mechRightArmAngle = Math.atan2(nearestR.y - p.y, nearestR.x - p.x);
          p.facing = Math.cos(p.mechRightArmAngle) >= 0 ? 1 : -1;
        } else {
          p.mechRightArmAngle = p.facing >= 0 ? 0 : Math.PI;
        }
        p.mechPunchTimer = (p.mechPunchTimer ?? 0) - dt;
        const atkScale = Math.max(0.45, 1 + p.stats.attackSpeedPct / 100);
        if (p.mechPunchTimer <= 0) {
          const punchCd = Math.max(0.14, 0.28 / atkScale);
          p.mechPunchTimer = punchCd;
          p.mechPunchAnim = 1.0;
          const punchAng = p.mechRightArmAngle ?? (p.facing >= 0 ? 0 : Math.PI);
          const reach = Math.round(126 * (1 + p.stats.aoeBonusPct / 200));
          const punchDmg = Math.max(
            8,
            Math.round(
              (19 + p.stats.meleeDmg * 1.45 + stage * 4) *
                (1 + p.stats.damagePct / 100) *
                GLOBAL_PLAYER_DMG_MULT
            )
          );
          this.slashes.push({
            x: p.x + Math.cos(punchAng) * 32,
            y: p.y + Math.sin(punchAng) * 32,
            angle: punchAng,
            arcWidth: 1.05,
            range: reach,
            color: '#ffaa44',
            accent: '#ffe082',
            life: 0.24,
            maxLife: 0.24,
            isMechPunch: true,
            swingDir: Math.random() < 0.5 ? 1 : -1,
          });
          if (isVsMode) {
            for (const opp of vsRivals) {
              const dx = opp.x - p.x;
              const dy = opp.y - p.y;
              const d = Math.hypot(dx, dy);
              if (d <= reach + opp.radius) {
                const ang = Math.atan2(dy, dx);
                let diff = ang - punchAng;
                while (diff > Math.PI) diff -= Math.PI * 2;
                while (diff < -Math.PI) diff += Math.PI * 2;
                if (Math.abs(diff) <= 0.72 || d < 54) {
                  const isCrit = Math.random() * 100 < p.stats.critChance;
                  this.damageOpponentPlayer(p, opp, isCrit ? Math.round(punchDmg * 1.5) : punchDmg, p.x, p.y, 0);
                }
              }
            }
          } else {
            for (const e of this.enemies) {
              const dx = e.x - p.x;
              const dy = e.y - p.y;
              const d = Math.hypot(dx, dy);
              if (d <= reach + e.radius) {
                const ang = Math.atan2(dy, dx);
                let diff = ang - punchAng;
                while (diff > Math.PI) diff -= Math.PI * 2;
                while (diff < -Math.PI) diff += Math.PI * 2;
                if (Math.abs(diff) <= 0.68 || d < 50) {
                  const isCrit = Math.random() * 100 < p.stats.critChance;
                  this.damageEnemy(e, isCrit ? Math.round(punchDmg * 1.75) : punchDmg, isCrit, punchAng, 220, p.slot, 0, true);
                }
              }
            }
          }
        }

        // W5+: Left Mechanical Arm — ranged auto-cannon firing projectiles!
        if (stage >= 2 && nearestR) {
          p.mechLeftGunTimer = (p.mechLeftGunTimer ?? 0) - dt;
          if (p.mechLeftGunTimer <= 0) {
            p.mechLeftGunTimer = Math.max(0.24, 0.56 / atkScale);
            const ang = Math.atan2(nearestR.y - p.y, nearestR.x - p.x);
            const shotDmg = Math.max(
              10,
              Math.round(
                (22 + p.stats.rangedDmg * 1.4 + stage * 4) *
                  (1 + p.stats.damagePct / 100) *
                  GLOBAL_PLAYER_DMG_MULT
              )
            );
            this.projectiles.push({
              fromPlayer: true,
              ownerSlot: p.slot,
              x: p.x - p.facing * 22,
              y: p.y - 4,
              vx: Math.cos(ang) * 580,
              vy: Math.sin(ang) * 580,
              radius: 8,
              damage: shotDmg,
              life: 1.4,
              color: '#ff8243',
              accent: '#ffe082',
              knockback: 120,
              bounces: 0,
              pierce: 1 + Math.max(0, p.stats.pierceBonus),
              aoeRadius: 34,
              chillDuration: 0,
              crit: false,
              hitIds: new Set(),
            });
            soundEngine.playShoot(false);
          }
        }

        // NEW TECH GADGET #1 (Stage 2+): Twin Shoulder Laser Turrets!
        if (stage >= 2 && hasTargets) {
          p.mechShoulderTimer = (p.mechShoulderTimer ?? 0) - dt;
          if (p.mechShoulderTimer <= 0) {
            p.mechShoulderTimer = Math.max(0.75, 1.55 / atkScale);
            const sDmg = Math.max(10, Math.round((20 + p.stats.elementalDmg * 1.3 + stage * 5) * (1 + p.stats.damagePct / 100) * GLOBAL_PLAYER_DMG_MULT));
            if (isVsMode) {
              const sortedOpp = [...vsRivals]
                .sort((a, b) => distSq(p.x, p.y, a.x, a.y) - distSq(p.x, p.y, b.x, b.y))
                .slice(0, 2);
              sortedOpp.forEach((opp, idx) => {
                const sx = p.x + (idx === 0 ? -18 : 18);
                const sy = p.y - 24;
                this.beams.push({ x1: sx, y1: sy, x2: opp.x, y2: opp.y, color: '#38bdf8', accent: '#ffffff', width: 5, life: 0.16, maxLife: 0.16 });
                this.damageOpponentPlayer(p, opp, sDmg, sx, sy, 0);
              });
            } else {
              const sorted = [...this.enemies]
                .sort((a, b) => distSq(p.x, p.y, a.x, a.y) - distSq(p.x, p.y, b.x, b.y))
                .slice(0, 2);
              sorted.forEach((t, idx) => {
                const sx = p.x + (idx === 0 ? -18 : 18);
                const sy = p.y - 24;
                this.beams.push({ x1: sx, y1: sy, x2: t.x, y2: t.y, color: '#38bdf8', accent: '#ffffff', width: 5, life: 0.16, maxLife: 0.16 });
                this.damageEnemy(t, sDmg, false, Math.atan2(t.y - sy, t.x - sx), 85, p.slot, 0, true);
              });
            }
            soundEngine.playZap();
          }
        }

        // NEW TECH GADGET #2 (Stage 3+): EMP Shockwave Pulse Ring!
        if (stage >= 3 && hasTargets) {
          p.mechEmpTimer = (p.mechEmpTimer ?? 0) - dt;
          if (p.mechEmpTimer <= 0) {
            p.mechEmpTimer = 3.2;
            const empRad = 185;
            const empDmg = Math.max(14, Math.round((26 + p.stats.elementalDmg * 1.6 + stage * 6) * (1 + p.stats.damagePct / 100) * GLOBAL_PLAYER_DMG_MULT));
            this.spawnRing(p.x, p.y, empRad, '#38bdf8');
            soundEngine.playZap();
            if (isVsMode) {
              for (const opp of vsRivals) {
                if (Math.hypot(opp.x - p.x, opp.y - p.y) <= empRad + opp.radius) {
                  this.damageOpponentPlayer(p, opp, empDmg, p.x, p.y, 0);
                }
              }
            } else {
              for (const e of this.enemies) {
                if (Math.hypot(e.x - p.x, e.y - p.y) <= empRad + e.radius) {
                  this.damageEnemy(e, empDmg, false, Math.atan2(e.y - p.y, e.x - p.x), 210, p.slot, 1.8, true);
                }
              }
            }
          }
        }

        // NEW TECH GADGET #3 (Stage 4 / VS Start): Twin Homing Mini-Rocket Pods!
        if (stage >= 4 && hasTargets) {
          p.mechRocketTimer = (p.mechRocketTimer ?? 0) - dt;
          if (p.mechRocketTimer <= 0) {
            p.mechRocketTimer = 2.0;
            const rDmg = Math.max(18, Math.round((34 + p.stats.rangedDmg * 1.5 + stage * 6) * (1 + p.stats.damagePct / 100) * GLOBAL_PLAYER_DMG_MULT));
            for (let k = -1; k <= 1; k += 2) {
              const a = (p.mechRightArmAngle ?? 0) + k * 0.55;
              this.projectiles.push({
                fromPlayer: true,
                fromEngineering: true,
                ownerSlot: p.slot,
                x: p.x + k * 20,
                y: p.y - 18,
                vx: Math.cos(a) * 440,
                vy: Math.sin(a) * 440,
                radius: 9,
                damage: rDmg,
                life: 2.2,
                color: '#f59e0b',
                accent: '#fef08a',
                knockback: 180,
                bounces: 0,
                pierce: 0,
                aoeRadius: 68,
                chillDuration: 0,
                homing: true,
                crit: false,
                hitIds: new Set(),
                weaponId: 'rivet_flak',
              });
            }
            soundEngine.playShoot(true);
          }
        }
      }
    }

    // THE FINAL MELON: Active 10s boss transformation — all 11 bosses w/ unique updated kits & full heal revert!
    if (p.morphBossId && (p.morphTimer ?? 0) > 0) {
      p.morphTimer = Math.max(0, (p.morphTimer ?? 0) - dt);
      const arch = BOSS_ARCHETYPE_MAP[p.morphBossId];
      // Sweeping boss laser tick when active
      if ((p.morphLaserTimer ?? 0) > 0) {
        p.morphLaserTimer = Math.max(0, (p.morphLaserTimer ?? 0) - dt);
        p.morphLaserAngle = (p.morphLaserAngle ?? 0) + dt * 1.4;
        const lx = p.x + Math.cos(p.morphLaserAngle) * 680;
        const ly = p.y + Math.sin(p.morphLaserAngle) * 680;
        this.beams.push({ x1: p.x, y1: p.y, x2: lx, y2: ly, color: arch.accentColor, accent: '#ffffff', width: 14, life: 0.06, maxLife: 0.06 });
        const laserDmg = Math.max(12, Math.round((32 + this.wave * 6) * (1 + p.stats.damagePct / 100) * GLOBAL_PLAYER_DMG_MULT));
        for (const e of this.enemies) {
          const edx = e.x - p.x;
          const edy = e.y - p.y;
          const proj = edx * Math.cos(p.morphLaserAngle) + edy * Math.sin(p.morphLaserAngle);
          if (proj > 0 && proj < 680) {
            const perp = Math.abs(-edx * Math.sin(p.morphLaserAngle) + edy * Math.cos(p.morphLaserAngle));
            if (perp <= e.radius + 12) this.damageEnemy(e, Math.round(laserDmg * 0.45), false, p.morphLaserAngle, 90, p.slot, 0, false);
          }
        }
      }
      // Periodic boss signature attack burst aimed at nearest enemy!
      p.morphAttackTimer = (p.morphAttackTimer ?? 0) - dt;
      if (p.morphAttackTimer <= 0 && this.enemies.length > 0) {
        p.morphAttackTimer = 1.05;
        const nearest = this.enemies.reduce((a, b) => (distSq(p.x, p.y, a.x, a.y) < distSq(p.x, p.y, b.x, b.y) ? a : b));
        const aim = Math.atan2(nearest.y - p.y, nearest.x - p.x);
        const mDmg = Math.max(20, Math.round((48 + this.wave * 8 + p.stats.meleeDmg * 1.4 + p.stats.rangedDmg * 1.4) * (1 + p.stats.damagePct / 100) * GLOBAL_PLAYER_DMG_MULT));
        const idx = p.morphMoveIdx ?? 0;
        p.morphMoveIdx = idx + 1;
        if (p.morphBossId === 'old_mech') {
          // Homing missile salvo + scrap rocket blast
          for (let k = -1; k <= 1; k++) {
            this.projectiles.push({ fromPlayer: true, ownerSlot: p.slot, x: p.x, y: p.y, vx: Math.cos(aim + k * 0.25) * 540, vy: Math.sin(aim + k * 0.25) * 540, radius: 11, damage: mDmg, life: 2.0, color: '#f59e0b', accent: '#fef08a', knockback: 220, bounces: 0, pierce: 0, aoeRadius: 78, chillDuration: 0, homing: true, crit: false, hitIds: new Set(), weaponId: 'rivet_flak' });
          }
          soundEngine.playShoot(true);
        } else if (p.morphBossId === 'big_al') {
          // Barbell shock slam + dumbbell fan
          this.spawnRing(p.x, p.y, 260, '#ef4444');
          this.screenShake = Math.max(this.screenShake, 9);
          for (const e of this.enemies) {
            if (Math.hypot(e.x - p.x, e.y - p.y) <= 260 + e.radius) {
              this.damageEnemy(e, mDmg, false, Math.atan2(e.y - p.y, e.x - p.x), 360, p.slot, 0, false);
            }
          }
          for (let k = -2; k <= 2; k++) {
            this.projectiles.push({ fromPlayer: true, ownerSlot: p.slot, x: p.x, y: p.y, vx: Math.cos(aim + k * 0.22) * 480, vy: Math.sin(aim + k * 0.22) * 480, radius: 13, damage: Math.round(mDmg * 0.78), life: 1.4, color: '#94a3b8', accent: '#ef4444', knockback: 260, bounces: 0, pierce: 1, aoeRadius: 0, chillDuration: 0, crit: false, hitIds: new Set(), weaponId: 'piston_crusher' });
          }
        } else if (p.morphBossId === 'prism_sovereign') {
          // Sweeping prism beam + kaleido bouncing diamond shards
          p.morphLaserAngle = aim - 0.55;
          p.morphLaserTimer = 0.95;
          for (let k = 0; k < 10; k++) {
            const a = (Math.PI * 2 * k) / 10 + idx * 0.3;
            this.projectiles.push({ fromPlayer: true, ownerSlot: p.slot, x: p.x, y: p.y, vx: Math.cos(a) * 510, vy: Math.sin(a) * 510, radius: 9, damage: Math.round(mDmg * 0.7), life: 1.6, color: '#7dd3fc', accent: '#ffffff', knockback: 120, bounces: 2, pierce: 1, aoeRadius: 0, chillDuration: 0, crit: false, hitIds: new Set(), weaponId: 'prism_beam' });
          }
          soundEngine.playZap();
        } else if (p.morphBossId === 'king_blobfish') {
          // Belly slam + slowing slime bubble ring
          this.spawnRing(p.x, p.y, 215, '#ff7eb6');
          for (let k = 0; k < 10; k++) {
            const a = (Math.PI * 2 * k) / 10;
            this.projectiles.push({ fromPlayer: true, ownerSlot: p.slot, x: p.x, y: p.y, vx: Math.cos(a) * 400, vy: Math.sin(a) * 400, radius: 13, damage: Math.round(mDmg * 0.72), life: 1.6, color: '#ff7eb6', accent: '#ffe3f1', knockback: 170, bounces: 0, pierce: 1, aoeRadius: 52, chillDuration: 1.4, crit: false, hitIds: new Set(), weaponId: 'water_balloon' });
          }
        } else if (p.morphBossId === 'melon_monarch') {
          // Royal Seed Curtain + Rind Ricochet
          for (let k = -4; k <= 4; k++) {
            const a = aim + k * 0.14;
            this.projectiles.push({ fromPlayer: true, ownerSlot: p.slot, x: p.x, y: p.y, vx: Math.cos(a) * 540, vy: Math.sin(a) * 540, radius: 8, damage: Math.round(mDmg * 0.68), life: 1.6, color: '#7ce85b', accent: '#fde047', knockback: 140, bounces: 2, pierce: 1, aoeRadius: 0, chillDuration: 0, crit: false, hitIds: new Set(), weaponId: 'seed_rifle' });
          }
          soundEngine.playShoot(true);
        } else if (p.morphBossId === 'bramble_king') {
          // Thorn Lash burst + Splinter Boomerangs
          this.spawnRing(p.x, p.y, 190, '#4ade80');
          for (let k = 0; k < 8; k++) {
            const a = (Math.PI * 2 * k) / 8 + idx * 0.2;
            this.projectiles.push({ fromPlayer: true, ownerSlot: p.slot, x: p.x, y: p.y, vx: Math.cos(a) * 490, vy: Math.sin(a) * 490, radius: 10, damage: Math.round(mDmg * 0.75), life: 1.5, color: '#4ade80', accent: '#f59e0b', knockback: 160, bounces: 0, pierce: 2, aoeRadius: 0, chillDuration: 0, boomerang: true, crit: false, hitIds: new Set(), weaponId: 'sawblade_yoyo' });
          }
          soundEngine.playMelee();
        } else if (p.morphBossId === 'cinder_sovereign') {
          // Magma Wave + Roaring Fire Ring (inflicts burn!)
          this.spawnRing(p.x, p.y, 210, '#fb923c');
          for (let k = 0; k < 12; k++) {
            const a = (Math.PI * 2 * k) / 12 + idx * 0.25;
            this.projectiles.push({ fromPlayer: true, ownerSlot: p.slot, x: p.x, y: p.y, vx: Math.cos(a) * 430, vy: Math.sin(a) * 430, radius: 13, damage: Math.round(mDmg * 0.65), life: 1.35, color: '#ff5229', accent: '#fde047', knockback: 120, bounces: 0, pierce: 1, aoeRadius: 42, chillDuration: 0, burnDuration: 4.5, burnDps: Math.round(mDmg * 0.4), isFireFlame: true, crit: false, hitIds: new Set(), weaponId: 'dragon_pepper' });
          }
          soundEngine.playBurnCrackle(true);
        } else if (p.morphBossId === 'storm_conductor') {
          // Chain Arc Overload + lightning laser sweep
          p.morphLaserAngle = aim - 0.6;
          p.morphLaserTimer = 0.75;
          for (let k = 0; k < 6; k++) {
            const a = aim + (k - 2.5) * 0.24;
            this.projectiles.push({ fromPlayer: true, ownerSlot: p.slot, x: p.x, y: p.y, vx: Math.cos(a) * 600, vy: Math.sin(a) * 600, radius: 9, damage: Math.round(mDmg * 0.7), life: 1.3, color: '#facc15', accent: '#38bdf8', knockback: 130, bounces: 0, pierce: 1, aoeRadius: 0, chillDuration: 0, chainArcs: 3, crit: false, hitIds: new Set(), weaponId: 'arc_coil' });
          }
          soundEngine.playZap();
        } else if (p.morphBossId === 'eclipse_warden') {
          // Crescent Mirror Fan + Frost-Shadow Orbs
          for (let k = -3; k <= 3; k++) {
            const a = aim + k * 0.19;
            this.projectiles.push({ fromPlayer: true, ownerSlot: p.slot, x: p.x, y: p.y, vx: Math.cos(a) * 470, vy: Math.sin(a) * 470, radius: 11, damage: Math.round(mDmg * 0.78), life: 1.7, color: '#38bdf8', accent: '#0f172a', knockback: 140, bounces: 1, pierce: 2, aoeRadius: 0, chillDuration: 1.8, crit: false, hitIds: new Set(), weaponId: 'frost_wand' });
          }
          soundEngine.playZap();
        } else if (p.morphBossId === 'abyssal_apex') {
          // Singularity Star Wheel + Void Laser Sweep
          p.morphLaserAngle = aim - 0.7;
          p.morphLaserTimer = 0.9;
          for (let k = 0; k < 14; k++) {
            const a = (Math.PI * 2 * k) / 14 + idx * 0.35;
            this.projectiles.push({ fromPlayer: true, ownerSlot: p.slot, x: p.x, y: p.y, vx: Math.cos(a) * 490, vy: Math.sin(a) * 490, radius: 10, damage: Math.round(mDmg * 0.68), life: 1.6, color: '#c084fc', accent: '#ff6495', knockback: 150, bounces: 1, pierce: 2, aoeRadius: 0, chillDuration: 0, homing: k % 3 === 0, crit: false, hitIds: new Set(), weaponId: 'runic_orbiter' });
          }
          soundEngine.playZap();
        } else {
          // CHRONO-RIND SOVEREIGN: Time-Echo Ring + Golden Clockwork Cross-Barrage + Gravity Collapse!
          this.spawnRing(p.x, p.y, 280, '#ffd166');
          p.morphLaserAngle = aim - 0.8;
          p.morphLaserTimer = 1.0;
          for (const e of this.enemies) {
            const d = Math.hypot(e.x - p.x, e.y - p.y);
            if (d <= 280 + e.radius) {
              const pullA = Math.atan2(p.y - e.y, p.x - e.x);
              e.x += Math.cos(pullA) * 35;
              e.y += Math.sin(pullA) * 35;
              this.damageEnemy(e, Math.round(mDmg * 0.9), false, pullA, 120, p.slot, 1.5, false);
            }
          }
          for (let k = 0; k < 16; k++) {
            const a = (Math.PI * 2 * k) / 16 + idx * 0.2;
            this.projectiles.push({ fromPlayer: true, ownerSlot: p.slot, x: p.x, y: p.y, vx: Math.cos(a) * 530, vy: Math.sin(a) * 530, radius: 10, damage: Math.round(mDmg * 0.72), life: 1.7, color: '#ffd166', accent: '#e11d48', knockback: 180, bounces: 1, pierce: 2, aoeRadius: 36, chillDuration: 0.8, crit: true, hitIds: new Set(), weaponId: 'prism_beam' });
          }
          soundEngine.playBossSpawn();
        }
      }
      // Contact stomp aura while giant
      if (this.enemies.length > 0 && Math.random() < dt * 6) {
        const stompDmg = Math.max(12, Math.round((24 + this.wave * 4) * (1 + p.stats.damagePct / 100) * GLOBAL_PLAYER_DMG_MULT));
        for (const e of this.enemies) {
          if (Math.hypot(e.x - p.x, e.y - p.y) <= p.radius + e.radius + 14) {
            this.damageEnemy(e, stompDmg, false, Math.atan2(e.y - p.y, e.x - p.x), 240, p.slot, 0, false);
          }
        }
      }
      // Revert after 17.5s -> Full Heal to normal Max HP!
      if (p.morphTimer <= 0) {
        p.morphBossId = null;
        p.morphTimer = 0;
        p.morphLaserTimer = 0;
        p.bodyScale = p.morphPreScale ?? 1;
        p.radius = p.morphPreRadius ?? 21;
        this.recalcPlayerStats(p);
        p.hp = p.stats.maxHp; // Confirmed: full heal to normal Max HP!
        p.invulnTimer = Math.max(p.invulnTimer, 0.7);
        this.spawnRing(p.x, p.y, 120, '#4ade80');
        this.spawnText(p.x, p.y - 34, 'REVERTED · FULL HEAL!', '#4ade80', 14);
        soundEngine.playUnlock();
      }
    }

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
          radius: 34,
          dps: 0,
          life: 6.8,
          maxLife: 6.8,
          tickTimer: 99,
          color: '#ff7eb6',
          slowPct: 0.56,
          isSlimeTrail: true,
        });
        if (this.pools.length > 140) {
          const oldest = this.pools.findIndex((pl) => pl.isSlimeTrail);
          if (oldest >= 0) this.pools.splice(oldest, 1);
        }
      }
    }

    // Hypersonic's blazing elemental fire trail (and wide 2x damage BLUE fire trail when dashing!)
    if (def.burningTrail) {
      p.fireTrailTimer = (p.fireTrailTimer ?? 0) - dt;
      const movedDist = Math.hypot(p.x - (p.lastFireX ?? -999), p.y - (p.lastFireY ?? -999));
      const isDashing = p.dashActiveTimer > 0;
      if (p.fireTrailTimer <= 0 && movedDist >= (isDashing ? 16 : 22)) {
        p.fireTrailTimer = isDashing ? 0.022 : 0.04;
        p.lastFireX = p.x;
        p.lastFireY = p.y;
        const baseTrailDps = Math.max(
          18,
          Math.round(
            (32 + p.stats.elementalDmg * 5.2 + this.wave * 3) *
              (1 + p.stats.damagePct / 100) *
              GLOBAL_PLAYER_DMG_MULT
          )
        );
        const trailDps = isDashing ? baseTrailDps * 2 : baseTrailDps;
        this.pools.push({
          fromPlayer: true,
          ownerSlot: p.slot,
          x: p.x,
          y: p.y + 8,
          radius: Math.round((isDashing ? 48 : 30) * (1 + p.stats.aoeBonusPct / 150)),
          dps: trailDps,
          life: isDashing ? 3.8 : 3.0,
          maxLife: isDashing ? 3.8 : 3.0,
          tickTimer: 0.06,
          color: isDashing ? '#38bdf8' : '#ff6e2b',
          isFireTrail: true,
          isBlueFire: isDashing,
        });
        // Extra rising ember spark burst on spawn
        if (Math.random() < (isDashing ? 0.95 : 0.5)) {
          this.particles.push({
            x: p.x + randRange(-14, 14),
            y: p.y + randRange(-6, 10),
            vx: randRange(-40, 40),
            vy: randRange(-90, -35),
            size: isDashing ? randRange(3, 5.5) : randRange(2, 4),
            color: isDashing ? (Math.random() < 0.5 ? '#bae6fd' : '#38bdf8') : (Math.random() < 0.5 ? '#fef08a' : '#ff7b29'),
            life: 0.45,
            maxLife: 0.45,
            shape: 'circle',
          });
        }
        if (this.pools.length > 150) {
          const oldest = this.pools.findIndex((pl) => pl.isFireTrail && !pl.isBlueFire);
          if (oldest >= 0) this.pools.splice(oldest, 1);
          else this.pools.shift();
        }
      }
    }

    // Gym Bro Cat mid-round ground smash full-map shockwave (fires at 50% wave duration!)
    if (
      def.gymMuscle &&
      !p.gymSmashTriggered &&
      this.phase === 'PLAYING' &&
      this.waveDuration > 0 &&
      this.waveTimeLeft <= this.waveDuration * 0.5
    ) {
      p.gymSmashTriggered = true;
      const stage = p.gymMuscleStage ?? getGymMuscleStage(this.wave);
      const b = getGymMuscleBonuses(stage);
      const smashDmg = Math.max(
        28,
        Math.round(
          (48 + p.stats.meleeDmg * 2.4 + this.wave * 8) *
            b.smashMult *
            (1 + p.stats.damagePct / 100) *
            GLOBAL_PLAYER_DMG_MULT
        )
      );
      this.screenShake = Math.max(this.screenShake, 12 + stage * 2.2);
      soundEngine.playShoot(true);
      soundEngine.playUnlock();
      const mapRadius = Math.hypot(this.arenaW, this.arenaH);
      this.spawnRing(p.x, p.y, 160 + stage * 30, '#ef4444');
      this.spawnRing(p.x, p.y, 380 + stage * 55, '#fbbf24');
      this.spawnRing(p.x, p.y, Math.min(mapRadius, 920 + stage * 80), '#fde68a');
      this.spawnText(p.x, p.y - 42 * p.bodyScale, `MUSCLE SMASH! (${b.label})`, '#fbbf24', 18);
      for (const e of this.enemies) {
        if (e.hp > 0) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          this.damageEnemy(e, smashDmg, true, ang, 340 + stage * 40, p.slot, 0, false);
        }
      }
    }
  }

  private spawnBlueFireBurst(p: PlayerState, x: number, y: number) {
    const baseTrailDps = Math.max(
      18,
      Math.round(
        (32 + p.stats.elementalDmg * 5.2 + this.wave * 3) *
          (1 + p.stats.damagePct / 100) *
          GLOBAL_PLAYER_DMG_MULT
      )
    );
    this.pools.push({
      fromPlayer: true,
      ownerSlot: p.slot,
      x,
      y: y + 8,
      radius: Math.round(52 * (1 + p.stats.aoeBonusPct / 150)),
      dps: baseTrailDps * 2,
      life: 4.0,
      maxLife: 4.0,
      tickTimer: 0.05,
      color: '#38bdf8',
      isFireTrail: true,
      isBlueFire: true,
    });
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
      const eff = getEffectiveWeaponStats(def, w.tier, p.stats);
      const orbitR = (38 + Math.min(20, wCount * 2)) * p.bodyScale;
      const orbitAng = -Math.PI / 2 + (Math.PI * 2 * i) / wCount;
      const wx = p.x + Math.cos(orbitAng) * orbitR;
      const wy = p.y + Math.sin(orbitAng) * orbitR;

      if (w.recoil > 0) w.recoil = Math.max(0, w.recoil - dt * 16);
      if (w.swingProgress > 0) {
        const isHeavySwing =
          def.id === 'watermelon_hammer' ||
          def.id === 'the_scythe' ||
          def.id === 'void_scythe';
        const isFastSwing =
          def.id === 'metronome_rapier' ||
          def.id === 'eclipse_dagger';
        const decayRate = isHeavySwing ? 3.1 : isFastSwing ? 4.4 : 3.7;
        w.swingProgress = Math.max(0, w.swingProgress - dt * decayRate);
      }

      // Engineering summon weapons usually just orbit, EXCEPT Turret Wrench also swings melee around the player!
      if (def.summonKind && def.id !== 'turret_wrench') {
        w.angle = -Math.PI / 2 + Math.sin(this.runTimeSec * 2 + i) * 0.25;
        continue;
      }

      if (def.id === 'turret_wrench') {
        const meleeRange = 104 * p.bodyScale;
        w.cooldownTimer -= dt * surgeMult;
        let hitTargetX: number | null = null;
        let hitTargetY: number | null = null;
        let bestD2 = meleeRange * meleeRange;
        if (this.lobby.mode === 'vs') {
          for (const opp of this.players) {
            if (!opp.alive || opp.vsTeam === p.vsTeam) continue;
            const d2 = distSq(p.x, p.y, opp.x, opp.y);
            if (d2 < bestD2) { bestD2 = d2; hitTargetX = opp.x; hitTargetY = opp.y; }
          }
        } else {
          for (const e of this.enemies) {
            const d2 = distSq(p.x, p.y, e.x, e.y);
            if (d2 < bestD2) { bestD2 = d2; hitTargetX = e.x; hitTargetY = e.y; }
          }
        }
        if (hitTargetX !== null && hitTargetY !== null) {
          w.angle = Math.atan2(hitTargetY - p.y, hitTargetX - p.x);
          if (w.cooldownTimer <= 0) {
            w.cooldownTimer = Math.max(0.45, 0.92 / Math.max(0.45, 1 + p.stats.attackSpeedPct / 100));
            w.swingProgress = 1;
            w.swingDir *= -1;
            const swingDmg = Math.max(5, Math.round((14 + p.stats.meleeDmg * 1.4 + w.tier * 6) * (1 + p.stats.damagePct / 100) * GLOBAL_PLAYER_DMG_MULT));
            soundEngine.playMelee();
            this.slashes.push({
              x: p.x,
              y: p.y,
              angle: w.angle,
              arcWidth: 2.15,
              range: meleeRange,
              color: def.color,
              accent: def.accent,
              life: 0.28,
              maxLife: 0.28,
              weaponId: 'turret_wrench',
              tier: w.tier,
              swingDir: w.swingDir,
            });
            if (this.lobby.mode === 'vs') {
              for (const opp of this.players) {
                if (!opp.alive || opp.vsTeam === p.vsTeam) continue;
                if (Math.hypot(opp.x - p.x, opp.y - p.y) <= meleeRange + opp.radius) {
                  this.damageOpponentPlayer(p, opp, swingDmg, p.x, p.y, p.stats.confusion);
                }
              }
            } else {
              for (const e of this.enemies) {
                if (Math.hypot(e.x - p.x, e.y - p.y) <= meleeRange + e.radius) {
                  let diff = Math.atan2(e.y - p.y, e.x - p.x) - w.angle;
                  while (diff > Math.PI) diff -= Math.PI * 2;
                  while (diff < -Math.PI) diff += Math.PI * 2;
                  if (Math.abs(diff) <= 1.25) {
                    this.damageEnemy(e, swingDmg, false, w.angle, 160, p.slot, 0, false);
                  }
                }
              }
            }
          }
        } else {
          w.angle = -Math.PI / 2 + Math.sin(this.runTimeSec * 2 + i) * 0.25;
        }
        continue;
      }

      let nearest: { x: number; y: number; radius: number; enemy?: Enemy; player?: PlayerState; illusionIdx?: number } | null = null;
      let nearestD2 = (eff.aoeRadius > 0 || def.kind === 'ranged' ? def.range : def.range * p.bodyScale + 24) ** 2;
      if (this.lobby.mode === 'vs') {
        for (const opp of this.players) {
          if (!opp.alive || opp.vsTeam === p.vsTeam) continue;
          const d2 = distSq(wx, wy, opp.x, opp.y);
          if (d2 < nearestD2) {
            nearestD2 = d2;
            nearest = { x: opp.x, y: opp.y, radius: opp.radius, player: opp };
          }
        }
        // VS Mode: target rival Phantasm clones too!
        for (let ii = 0; ii < this.illusions.length; ii++) {
          const il = this.illusions[ii];
          const ilTeam = il.vsTeam ?? this.players[il.ownerSlot]?.vsTeam ?? -1;
          if (ilTeam === p.vsTeam) continue;
          const d2 = distSq(wx, wy, il.x, il.y);
          if (d2 < nearestD2) {
            nearestD2 = d2;
            nearest = { x: il.x, y: il.y, radius: il.radius, illusionIdx: ii };
          }
        }
      } else {
        for (const e of this.enemies) {
          const d2 = distSq(wx, wy, e.x, e.y);
          if (d2 < nearestD2) {
            nearestD2 = d2;
            nearest = { x: e.x, y: e.y, radius: e.radius, enemy: e };
          }
        }
      }
      // Brewster Healing Potion prioritizes hurt teammates (< 85% HP) so barely-scratched allies don't stop attacks on foes!
      if (def.id === 'healing_potion') {
        let lowestAlly: PlayerState | null = null;
        let lowestRatio = 0.85;
        for (const a of this.players) {
          if (!a.alive || a.slot === p.slot) continue;
          if (this.lobby.mode === 'vs' && a.vsTeam !== p.vsTeam) continue;
          if (distSq(wx, wy, a.x, a.y) > def.range * def.range) continue;
          const ratio = a.hp / Math.max(1, a.stats.maxHp);
          if (ratio < lowestRatio) {
            lowestRatio = ratio;
            lowestAlly = a;
          }
        }
        if (lowestAlly) {
          nearest = { x: lowestAlly.x, y: lowestAlly.y, radius: lowestAlly.radius };
        }
      }

      if (nearest) w.angle = Math.atan2(nearest.y - wy, nearest.x - wx);
      else w.angle = p.facing >= 0 ? 0 : Math.PI;

      // Healing Potion ignores surgeMult so cooldown is STRICTLY fixed at 1.5s!
      w.cooldownTimer -= def.fixedCooldown ? dt : dt * surgeMult;
      if (nearest && w.cooldownTimer <= 0) {
        w.cooldownTimer = eff.cooldown;
        w.shotCounter += 1;
        this.fireWeapon(p, w, def, wx, wy, nearest, eff);

        if (!def.fixedCooldown && charDef.doubleBurstEvery && w.shotCounter % charDef.doubleBurstEvery === 0) {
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
    target: { x: number; y: number; radius: number; enemy?: Enemy; player?: PlayerState },
    eff: ReturnType<typeof getEffectiveWeaponStats>
  ) {
    const charDef = CHARACTER_MAP[p.characterId];
    const critMult = charDef.critMultOverride ?? def.critMult;
    const isCrit = Math.random() * 100 < p.stats.critChance;
    const baseDmg = isCrit ? Math.round(eff.dmg * critMult) : eff.dmg;
    const knockback = Math.round(def.knockback * (1 + p.stats.knockbackPct / 100));
    const angle = Math.atan2(target.y - wy, target.x - wx);

    // NECROMANCER & REALM EXPANSION: exclusive ranged/drain weapons
    if (
      def.id === 'skull_of_the_undead' ||
      def.id === 'quill_of_comets' ||
      def.id === 'astral_orrery' ||
      def.id === 'anvil_rail_bellows' ||
      def.id === 'spore_mortar'
    ) {
      this.fireRealmWeapon(p, w, def, wx, wy, target, angle, baseDmg, isCrit, knockback, eff);
      return;
    }

    // CAN OF GASOLINE (Fuel Technician): Alternates detailed animated Pour -> Melee Gas-Can Smack!
    if (def.isFuelPour) {
      if (!p.gasPourCycle) p.gasPourCycle = {};
      const shouldPour = !p.gasPourCycle[w.uid];
      p.gasPourCycle[w.uid] = shouldPour;
      const fuelDur = 4.5 + w.tier * 1.5;
      if (shouldPour) {
        w.recoil = 6;
        w.swingProgress = 0.6;
        soundEngine.playGasPour();
        // Arcing gasoline droplets stream coating enemies, bosses, and VS rivals
        for (let k = 0; k < 7; k++) {
          const t = (k + 1) / 7;
          const spr = (Math.random() - 0.5) * 0.24;
          const a = angle + spr;
          const spd = 290 + k * 28;
          this.projectiles.push({
            fromPlayer: true,
            ownerSlot: p.slot,
            x: wx + Math.cos(angle) * 18,
            y: wy + Math.sin(angle) * 18,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            radius: 10 + t * 4,
            damage: 0,
            life: 0.52,
            color: '#2b1e12',
            accent: '#fbbf24',
            knockback: 25,
            bounces: 0,
            pierce: 3,
            aoeRadius: 34,
            chillDuration: 0,
            isFuelPour: true,
            crit: false,
            hitIds: new Set(),
            weaponId: def.id,
          });
        }
        // Leave a glistening fuel slick puddle
        this.pools.push({
          fromPlayer: true,
          ownerSlot: p.slot,
          x: wx + Math.cos(angle) * 78,
          y: wy + Math.sin(angle) * 78,
          radius: 44,
          dps: 0,
          life: 4.5,
          maxLife: 4.5,
          tickTimer: 0.2,
          color: '#261a10',
          isFuelPool: true,
        });
        if (this.lobby.mode === 'vs') {
          for (const opp of this.players) {
            if (!opp.alive || opp.vsTeam === p.vsTeam) continue;
            if (Math.hypot(opp.x - wx, opp.y - wy) <= def.range + opp.radius + 18) {
              this.applyFuelToPlayer(opp, fuelDur, p.slot);
            }
          }
        } else {
          for (const e of this.enemies) {
            if (Math.hypot(e.x - wx, e.y - wy) <= def.range + e.radius + 18) {
              let diff = Math.atan2(e.y - wy, e.x - wx) - angle;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              if (Math.abs(diff) <= 0.72) this.applyFuelToEnemy(e, fuelDur, p.slot);
            }
          }
        }
        this.spawnText(wx + Math.cos(angle) * 44, wy + Math.sin(angle) * 44 - 16, 'POUR!', '#fbbf24', 11);
        return;
      }
      // Else fall through to standard heavy melee gas-can smack!
    }

    // FLAMETHROWER (Forest Burner): light direct dmg + roaring tier-evolving AoE fire stream inflicting 7.5s burn!
    if (def.id === 'flamethrower') {
      w.recoil = 3 + w.tier * 0.6;
      soundEngine.playBurnCrackle(w.tier >= 4);
      const burnDps = Math.round(((def.burnDps ?? 14) + p.stats.elementalDmg * 1.1) * (1 + (w.tier - 1) * 0.45) * (1 + p.stats.damagePct / 100) * GLOBAL_PLAYER_DMG_MULT);
      const directDmg = Math.max(1, eff.dmg);
      const count = w.tier >= 3 ? 3 : 2;
      const spread = 0.26 + (w.tier - 1) * 0.04;
      const baseColor = w.tier === 4 ? '#c026d3' : w.tier === 3 ? '#0ea5e9' : w.tier === 2 ? '#f59e0b' : '#ff5229';
      const accentColor = w.tier === 4 ? '#fef9c3' : w.tier === 3 ? '#e0f2fe' : '#fde047';
      for (let k = 0; k < count; k++) {
        const a = angle + (Math.random() - 0.5) * spread;
        const spd = 390 + (w.tier - 1) * 28 + Math.random() * 90;
        this.projectiles.push({
          fromPlayer: true,
          ownerSlot: p.slot,
          x: wx + Math.cos(angle) * 22,
          y: wy + Math.sin(angle) * 22,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          radius: 13 + (w.tier - 1) * 3.5 + Math.random() * 5.5,
          damage: directDmg,
          life: 0.54 + (w.tier - 1) * 0.05 + Math.random() * 0.14,
          color: baseColor,
          accent: accentColor,
          knockback: 18 + (w.tier - 1) * 4,
          bounces: 0,
          pierce: 4 + (w.tier - 1),
          aoeRadius: eff.aoeRadius || 68,
          chillDuration: 0,
          burnDuration: def.burnDuration ?? 7.5,
          burnDps,
          isFireFlame: true,
          crit: false,
          hitIds: new Set(),
          weaponId: def.id,
          weaponTier: w.tier,
        });
      }
      return;
    }

    // BREWSTER 4 POTIONS (Healing Potion, Acid Flask, Frost Vial, Volatile Brew)
    if (def.isPotion) {
      w.recoil = 7;
      const pKind =
        def.id === 'healing_potion'
          ? 'heal'
          : def.id === 'acid_flask'
            ? 'acid'
            : def.id === 'frost_vial'
              ? 'frost'
              : 'volatile';
      soundEngine.playPotionSplash(pKind);
      const speed = def.projectileSpeed ?? 520;
      const mode = (w.shotCounter - 1) % 3; // Volatile Brew cycles Blast / Spark / Confuse
      if (def.id === 'frost_vial') {
        this.projectiles.push({
          fromPlayer: true,
          ownerSlot: p.slot,
          x: wx + Math.cos(angle) * 16,
          y: wy + Math.sin(angle) * 16,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 12,
          damage: baseDmg,
          life: 1.8,
          spin: 0.25,
          color: def.color,
          accent: def.accent,
          knockback,
          bounces: eff.bounces,
          pierce: 0,
          aoeRadius: 46,
          chillDuration: def.chillDuration ?? 3.2,
          isPotion: true,
          weaponTier: w.tier,
          crit: isCrit,
          hitIds: new Set(),
          weaponId: def.id,
        });
      } else {
        this.projectiles.push({
          fromPlayer: true,
          ownerSlot: p.slot,
          x: wx,
          y: wy,
          vx: 0,
          vy: 0,
          radius: 12,
          damage: baseDmg,
          life: 1.2,
          spin: 0.25,
          color: def.color,
          accent: def.accent,
          knockback,
          bounces: 0,
          pierce: 0,
          aoeRadius: eff.aoeRadius || 78,
          chillDuration: 0,
          burnDuration: def.id === 'volatile_brew' && mode === 0 ? def.burnDuration : undefined,
          burnDps: def.id === 'volatile_brew' && mode === 0 ? Math.round((def.burnDps ?? 11) * (1 + (w.tier - 1) * 0.45) * GLOBAL_PLAYER_DMG_MULT) : undefined,
          isPotion: true,
          weaponTier: w.tier,
          brewMode: mode,
          crit: isCrit,
          hitIds: new Set(),
          weaponId: def.id,
          startX: wx,
          startY: wy,
          targetX: target.x,
          targetY: target.y,
          flightTime: 0.48,
          elapsed: 0,
        });
      }
      return;
    }

    // Eclipse Dagger: shadow blink strike!
    if (def.blinkStrike) {
      w.recoil = 9;
      w.swingProgress = 1;
      w.swingDir *= -1;
      const dist = Math.hypot(target.x - wx, target.y - wy);
      const ex = wx + Math.cos(angle) * Math.min(dist, def.range);
      const ey = wy + Math.sin(angle) * Math.min(dist, def.range);
      this.beams.push({ x1: wx, y1: wy, x2: ex, y2: ey, color: '#a860ff', accent: '#ffb5e8', width: 9, life: 0.2, maxLife: 0.2 });
      this.slashes.push({
        x: ex,
        y: ey,
        angle,
        arcWidth: 1.5,
        range: 64 * p.bodyScale + w.tier * 6,
        color: def.color,
        accent: def.accent,
        life: 0.26,
        maxLife: 0.26,
        weaponId: 'eclipse_dagger',
        tier: w.tier,
        swingDir: w.swingDir,
      });
      if (target.player) {
        this.damageOpponentPlayer(p, target.player, baseDmg, wx, wy, p.stats.confusion);
      } else if (target.enemy) {
        this.damageEnemy(target.enemy, baseDmg, isCrit, angle, knockback, p.slot, def.chillDuration ?? 0, false);
      }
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
      const slashDur =
        def.id === 'watermelon_hammer' || def.id === 'forge_hammer'
          ? 0.34
          : def.id === 'the_scythe' || def.id === 'void_scythe' || def.id === 'thorny_vine' || def.id === 'piston_crusher' || def.id === 'mycelium_whip'
          ? 0.32
          : 0.25;
      this.slashes.push({
        x: wx,
        y: wy,
        angle,
        arcWidth: eff.arcWidth,
        range: meleeRange,
        color: def.color,
        accent: def.accent,
        life: slashDur,
        maxLife: slashDur,
        weaponId: def.id,
        tier: w.tier,
        swingDir: w.swingDir,
      });
      if (this.lobby.mode === 'vs') {
        for (const opp of this.players) {
          if (!opp.alive || opp.vsTeam === p.vsTeam) continue;
          if (Math.hypot(opp.x - wx, opp.y - wy) <= meleeRange + opp.radius) {
            this.damageOpponentPlayer(p, opp, baseDmg, wx, wy, p.stats.confusion);
            this.applySignatureMeleeHitVs(p, opp, def, wx, wy, baseDmg);
          }
        }
      } else {
        for (const e of [...this.enemies]) {
          if (e.hp <= 0) continue;
          const d = Math.hypot(e.x - wx, e.y - wy);
          if (d <= meleeRange + e.radius) {
            let diff = Math.atan2(e.y - wy, e.x - wx) - angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            if (Math.abs(diff) <= eff.arcWidth * 0.56) {
              this.damageEnemy(e, baseDmg, isCrit, angle, knockback, p.slot, def.chillDuration ?? 0, false);
              this.applySignatureMeleeHitEnemy(p, e, def, baseDmg);
            }
          }
        }
      }
      // Metronome Rapier: every 4th beat fires a golden crescendo wave & boosts ally speed!
      if (def.id === 'metronome_rapier' && w.shotCounter % 4 === 0) {
        soundEngine.playSignatureAbility('symphony');
        this.spawnRing(p.x, p.y, 92, '#fbbf24');
        this.projectiles.push({
          fromPlayer: true, ownerSlot: p.slot, x: wx, y: wy,
          vx: Math.cos(angle) * 560, vy: Math.sin(angle) * 560,
          radius: 14, damage: Math.round(baseDmg * 1.35), life: 0.9, spin: 0,
          color: '#fbbf24', accent: '#ffffff', knockback: 220, bounces: 0, pierce: 6,
          aoeRadius: 32, chillDuration: 0, crit: true, hitIds: new Set(), weaponId: 'bass_trombone',
        });
        for (const ally of this.players) {
          if (ally.alive && (this.lobby.mode !== 'vs' || ally.vsTeam === p.vsTeam) && Math.hypot(ally.x - p.x, ally.y - p.y) <= 180) {
            ally.dashSurgeTimer = Math.max(ally.dashSurgeTimer, 1.8);
          }
        }
      }
      if (eff.shockwaveRadius > 0) {
        const ix = wx + Math.cos(angle) * meleeRange * 0.65;
        const iy = wy + Math.sin(angle) * meleeRange * 0.65;
        this.spawnRing(ix, iy, eff.shockwaveRadius, def.accent);
        this.screenShake = Math.max(this.screenShake, 4.5);
        if (this.lobby.mode === 'vs') {
          for (const opp of this.players) {
            if (!opp.alive || opp.vsTeam === p.vsTeam) continue;
            if (Math.hypot(opp.x - ix, opp.y - iy) <= eff.shockwaveRadius + opp.radius) {
              this.damageOpponentPlayer(p, opp, Math.round(baseDmg * 0.55), ix, iy, p.stats.confusion);
            }
          }
        } else {
          for (const e of this.enemies) {
            if (Math.hypot(e.x - ix, e.y - iy) <= eff.shockwaveRadius + e.radius) {
              this.damageEnemy(e, Math.round(baseDmg * 0.55), false, Math.atan2(e.y - iy, e.x - ix), knockback * 1.15, p.slot, 0, false);
            }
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
          swingDir: -w.swingDir,
          tier: w.tier,
        });
      }
      return;
    }

    // Lobbed mortars & signature lobbed weapons (Seed Mortar, Magma Ring, Pipe Organ)
    if (def.id === 'seed_mortar' || def.id === 'magma_ring' || def.id === 'grand_pipe_organ') {
      w.recoil = 8;
      if (def.id === 'grand_pipe_organ') soundEngine.playSignatureAbility('symphony');
      else soundEngine.playShoot(true);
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
        isFireFlame: Boolean(def.isFireWeapon),
        cardSuit: def.id === 'deck_of_cards' ? (w.shotCounter + k) % 4 : undefined,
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

      let nearest: { x: number; y: number; enemy?: Enemy; player?: PlayerState } | null = null;
      let bestD2 = s.range * s.range;
      if (this.lobby.mode === 'vs') {
        for (const opp of this.players) {
          if (!opp.alive || opp.vsTeam === owner.vsTeam) continue;
          const d2 = distSq(s.x, s.y, opp.x, opp.y);
          if (d2 < bestD2) {
            bestD2 = d2;
            nearest = { x: opp.x, y: opp.y, player: opp };
          }
        }
        // Summons & turrets also attack rival Phantasm clones in VS mode!
        for (const il of this.illusions) {
          const ilTeam = il.vsTeam ?? this.players[il.ownerSlot]?.vsTeam ?? -1;
          if (ilTeam === owner.vsTeam) continue;
          const d2 = distSq(s.x, s.y, il.x, il.y);
          if (d2 < bestD2) {
            bestD2 = d2;
            nearest = { x: il.x, y: il.y };
          }
        }
      } else {
        for (const e of this.enemies) {
          const d2 = distSq(s.x, s.y, e.x, e.y);
          if (d2 < bestD2) {
            bestD2 = d2;
            nearest = { x: e.x, y: e.y, enemy: e };
          }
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
        if (nearest.player) {
          this.beams.push({ x1: s.x, y1: s.y, x2: nearest.x, y2: nearest.y, color: '#73e2ff', accent: '#c385ff', width: 5, life: 0.16, maxLife: 0.16 });
          this.damageOpponentPlayer(owner, nearest.player, s.damage, s.x, s.y, 0);
        } else if (nearest.enemy) {
          this.fireChainLightning(s.x, s.y, nearest.enemy, s.damage, Math.max(2, s.chainCount), s.ownerSlot, '#73e2ff', '#c385ff');
        }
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
      if (pool.tickTimer <= 0 && (pool.dps > 0 || pool.isFuelPool)) {
        pool.tickTimer = 0.35;
        if (pool.fromPlayer) {
          const owner = pool.ownerSlot >= 0 ? this.players[pool.ownerSlot] : null;
          // Support: Acid pools neutralize burn/fuel on allies & grant brief +40% attack speed surge!
          if (pool.isAcidPool) {
            for (const ally of this.players) {
              if (!ally.alive) continue;
              if (this.lobby.mode === 'vs' && owner && ally.vsTeam !== owner.vsTeam) continue;
              if (Math.hypot(ally.x - pool.x, ally.y - pool.y) <= pool.radius + ally.radius * 0.7) {
                const hadStatus = (ally.burnTimer ?? 0) > 0 || (ally.fueledTimer ?? 0) > 0;
                ally.burnTimer = 0;
                ally.burnIsDouble = false;
                ally.fueledTimer = 0;
                ally.dashSurgeTimer = Math.max(ally.dashSurgeTimer, 1.4);
                if (hadStatus) this.spawnText(ally.x, ally.y - ally.radius - 10, 'CLEANSE!', '#a3e635', 11);
              }
            }
          }
          if (this.lobby.mode === 'vs') {
            if (owner) {
              for (const opp of this.players) {
                if (!opp.alive || opp.vsTeam === owner.vsTeam) continue;
                if (Math.hypot(opp.x - pool.x, opp.y - pool.y) <= pool.radius + opp.radius * 0.7) {
                  if (pool.isFuelPool) {
                    this.applyFuelToPlayer(opp, 6.0, owner.slot);
                  } else {
                    this.damageOpponentPlayer(owner, opp, Math.max(2, Math.round(pool.dps * 0.35)), pool.x, pool.y, 0);
                  }
                }
              }
              for (let ii = this.illusions.length - 1; ii >= 0; ii--) {
                const il = this.illusions[ii];
                const ilTeam = il.vsTeam ?? this.players[il.ownerSlot]?.vsTeam ?? -1;
                if (ilTeam === owner.vsTeam) continue;
                if (Math.hypot(il.x - pool.x, il.y - pool.y) <= pool.radius + il.radius) {
                  il.hp -= Math.max(2, Math.round(pool.dps * 0.35));
                  if (il.hp <= 0) this.illusions.splice(ii, 1);
                }
              }
            }
          } else {
            for (const e of [...this.enemies]) {
              if (e.hp <= 0) continue;
              if (Math.hypot(e.x - pool.x, e.y - pool.y) <= pool.radius + e.radius) {
                if (pool.isFuelPool) {
                  this.applyFuelToEnemy(e, 6.0, pool.ownerSlot === -1 ? 0 : pool.ownerSlot);
                } else {
                  if (pool.isAcidPool) e.armorShred = Math.min(0.45, (e.armorShred ?? 0) + 0.08);
                  this.damageEnemy(e, Math.max(1, Math.round(pool.dps * 0.35)), false, 0, 10, pool.ownerSlot === -1 ? 0 : pool.ownerSlot, 0, false);
                }
              }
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
          life: 0.3,
          maxLife: 0.3,
          weaponId: 'void_scythe',
          tier: ds.tier ?? 1,
          swingDir: ds.swingDir ?? -1,
          isEcho: true,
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
          if (this.lobby.mode === 'vs' && m.ownerSlot !== -1) {
            const owner = this.players[m.ownerSlot];
            if (owner) {
              for (const opp of this.players) {
                if (!opp.alive || opp.vsTeam === owner.vsTeam) continue;
                if (Math.hypot(opp.x - m.x, opp.y - m.y) <= m.radius + opp.radius) {
                  this.damageOpponentPlayer(owner, opp, m.damage, m.x, m.y, 0);
                }
              }
            }
          } else {
            for (const e of this.enemies) {
              if (Math.hypot(e.x - m.x, e.y - m.y) <= m.radius + e.radius) {
                this.damageEnemy(e, m.damage, false, Math.atan2(e.y - m.y, e.x - m.x), 180, m.ownerSlot === -1 ? 0 : m.ownerSlot, 0, true);
              }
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

  private updateIllusions(dt: number) {
    for (let i = this.illusions.length - 1; i >= 0; i--) {
      const il = this.illusions[i];
      il.life -= dt;
      if (il.life <= 0 || il.hp <= 0) {
        this.spawnRing(il.x, il.y, 26, '#9cf2ff');
        this.illusions.splice(i, 1);
        continue;
      }
      il.walkAnim += dt * 11;
      il.x += il.vx * dt;
      il.y += il.vy * dt;
      if (il.vx > 8) il.facing = 1;
      else if (il.vx < -8) il.facing = -1;

      const clamped = this.clampToArena(il.x, il.y, il.radius);
      if (clamped.x !== il.x) il.vx = -il.vx * 0.92;
      if (clamped.y !== il.y) il.vy = -il.vy * 0.92;
      il.x = clamped.x;
      il.y = clamped.y;

      for (const ob of this.obstacles) {
        if (il.x + il.radius > ob.x && il.x - il.radius < ob.x + ob.w && il.y + il.radius > ob.y && il.y - il.radius < ob.y + ob.h) {
          const dl = Math.abs(il.x + il.radius - ob.x);
          const dr = Math.abs(ob.x + ob.w - (il.x - il.radius));
          const dt2 = Math.abs(il.y + il.radius - ob.y);
          const db = Math.abs(ob.y + ob.h - (il.y - il.radius));
          const mn = Math.min(dl, dr, dt2, db);
          if (mn === dl) { il.x = ob.x - il.radius; il.vx = -Math.abs(il.vx); }
          else if (mn === dr) { il.x = ob.x + ob.w + il.radius; il.vx = Math.abs(il.vx); }
          else if (mn === dt2) { il.y = ob.y - il.radius; il.vy = -Math.abs(il.vy); }
          else { il.y = ob.y + ob.h + il.radius; il.vy = Math.abs(il.vy); }
        }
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
    // MIRROR ARENA: 100% original Glass enemies ONLY!
    if (this.lobby.mode === 'mirror_arena') {
      if (w <= 2) return r < 0.62 ? 'shard_imp' : 'splitter_pane';
      if (w <= 5) {
        if (r < 0.3) return 'shard_imp';
        if (r < 0.55) return 'prism_stalker';
        if (r < 0.78) return 'mirror_orb';
        return 'splitter_pane';
      }
      if (r < 0.22) return 'shard_imp';
      if (r < 0.42) return 'prism_stalker';
      if (r < 0.62) return 'mirror_orb';
      if (r < 0.82) return 'glass_brute';
      return 'splitter_pane';
    }
    // THE JUNKYARD: 100% original Gear & Electronic enemies ONLY!
    if (this.lobby.mode === 'junkyard') {
      if (w <= 2) return r < 0.6 ? 'sawgear' : 'battery_bomb';
      if (w <= 5) {
        if (r < 0.28) return 'sawgear';
        if (r < 0.54) return 'microwave_zapper';
        if (r < 0.78) return 'vacuum_pulser';
        return 'battery_bomb';
      }
      if (r < 0.22) return 'sawgear';
      if (r < 0.42) return 'microwave_zapper';
      if (r < 0.62) return 'vacuum_pulser';
      if (r < 0.8) return 'battery_bomb';
      return 'scrap_golem';
    }
    // THE GYM: 100% original Gym-themed enemies ONLY!
    if (this.lobby.mode === 'gym') {
      if (w <= 2) return r < 0.58 ? 'treadmill_sprinter' : 'kettlebell_hopper';
      if (w <= 5) {
        if (r < 0.28) return 'treadmill_sprinter';
        if (r < 0.52) return 'kettlebell_hopper';
        if (r < 0.76) return 'protein_slime';
        return 'yoga_ball_bouncer';
      }
      if (r < 0.22) return 'treadmill_sprinter';
      if (r < 0.4) return 'kettlebell_hopper';
      if (r < 0.6) return 'protein_slime';
      if (r < 0.78) return 'yoga_ball_bouncer';
      return 'dumbbell_brute';
    }
    // THE GRAVEYARD: haunted spectral & crypt wave mix!
    if (this.lobby.mode === 'graveyard') {
      if (w <= 2) return r < 0.5 ? 'shadow_stalker' : r < 0.8 ? 'arc_wisp' : 'splitter_pod';
      if (w <= 5) {
        if (r < 0.28) return 'shadow_stalker';
        if (r < 0.54) return 'arc_wisp';
        if (r < 0.76) return 'charger';
        return 'splitter_pod';
      }
      if (r < 0.22) return 'shadow_stalker';
      if (r < 0.42) return 'arc_wisp';
      if (r < 0.62) return 'void_sovereign';
      if (r < 0.82) return 'charger';
      return 'sniper_firefly';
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
    // 6 Mirror Arena Glass enemies
    else if (kind === 'shard_imp') { radius = 17; hp = baseHp * 0.88; speed = 114 * spdScale; damage = Math.max(2, Math.round(3 * waveDmgScale)); seedValue += 1; }
    else if (kind === 'prism_stalker') { radius = 19; hp = baseHp * 1.15; speed = 118 * spdScale; damage = Math.max(3, Math.round(5 * waveDmgScale)); seedValue += 2; }
    else if (kind === 'mirror_orb') { radius = 20; hp = baseHp * 1.18; speed = 78 * spdScale; damage = Math.max(2, Math.round(4 * waveDmgScale)); seedValue += 2; }
    else if (kind === 'glass_brute') { radius = 27; hp = baseHp * 2.2; speed = 68 * spdScale; damage = Math.max(4, Math.round(6 * waveDmgScale)); seedValue += 3; }
    else if (kind === 'splitter_pane') { radius = 22; hp = baseHp * 1.45; speed = 72 * spdScale; damage = Math.max(2, Math.round(4 * waveDmgScale)); seedValue += 2; }
    else if (kind === 'mini_shard') { radius = 11; hp = baseHp * 0.42; speed = 132 * spdScale; damage = Math.max(1, Math.round(2 * waveDmgScale)); seedValue = 1; }
    // 5 Junkyard Gear & Electronic enemies
    else if (kind === 'sawgear') { radius = 18; hp = baseHp * 1.05; speed = 112 * spdScale; damage = Math.max(3, Math.round(4 * waveDmgScale)); seedValue += 1; }
    else if (kind === 'microwave_zapper') { radius = 22; hp = baseHp * 1.3; speed = 68 * spdScale; damage = Math.max(3, Math.round(5 * waveDmgScale)); seedValue += 2; }
    else if (kind === 'vacuum_pulser') { radius = 21; hp = baseHp * 1.35; speed = 78 * spdScale; damage = Math.max(2, Math.round(4 * waveDmgScale)); seedValue += 2; }
    else if (kind === 'battery_bomb') { radius = 16; hp = baseHp * 0.92; speed = 128 * spdScale; damage = Math.max(3, Math.round(5 * waveDmgScale)); seedValue += 2; }
    else if (kind === 'scrap_golem') { radius = 28; hp = baseHp * 2.35; speed = 64 * spdScale; damage = Math.max(4, Math.round(6 * waveDmgScale)); seedValue += 3; }
    // 5 The Gym themed enemies
    else if (kind === 'dumbbell_brute') { radius = 27; hp = baseHp * 2.45; speed = 72 * spdScale; damage = Math.max(4, Math.round(7 * waveDmgScale)); seedValue += 3; }
    else if (kind === 'kettlebell_hopper') { radius = 20; hp = baseHp * 1.4; speed = 96 * spdScale; damage = Math.max(3, Math.round(5 * waveDmgScale)); seedValue += 2; }
    else if (kind === 'protein_slime') { radius = 21; hp = baseHp * 1.25; speed = 74 * spdScale; damage = Math.max(3, Math.round(4 * waveDmgScale)); seedValue += 2; }
    else if (kind === 'treadmill_sprinter') { radius = 17; hp = baseHp * 0.95; speed = 148 * spdScale; damage = Math.max(3, Math.round(4 * waveDmgScale)); seedValue += 1; }
    else if (kind === 'yoga_ball_bouncer') { radius = 22; hp = baseHp * 1.6; speed = 112 * spdScale; damage = Math.max(3, Math.round(5 * waveDmgScale)); seedValue += 2; }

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

  // SOLO 1v1 BOSS WITH +25% HP PER PLAYER & 2× DAMAGE GLOBALLY
  private spawnBoss() {
    this.bossSpawnedThisWave = true;
    const dangerDef = DANGER_MAP[this.danger];
    const isBossRush = this.lobby.mode === 'boss_rush';
    let archId: BossArchetypeId;
    if (isBossRush) {
      archId = BOSS_RUSH_ORDER[Math.min(BOSS_RUSH_ORDER.length - 1, Math.max(0, this.wave - 1))];
    } else if (this.lobby.mode === 'gym') {
      archId = 'big_al';
    } else if (this.lobby.mode === 'blob_madness') {
      archId = 'king_blobfish';
    } else if (this.lobby.mode === 'mirror_arena') {
      archId = 'prism_sovereign';
    } else if (this.lobby.mode === 'junkyard') {
      archId = 'old_mech';
    } else if (this.lobby.mode === 'graveyard') {
      archId = 'lord_sepulcher';
    } else {
      archId = (['melon_monarch', 'bramble_king', 'cinder_sovereign', 'storm_conductor', 'eclipse_warden', 'abyssal_apex'] as BossArchetypeId[])[this.danger] ?? 'melon_monarch';
    }
    const arch = BOSS_ARCHETYPE_MAP[archId];
    const bossName = arch.name;
    // +25% additional HP per player AND 1.5x global boss HP + 1.5x boss movement speed!
    const playerHpScale = 1 + 0.25 * Math.max(1, this.players.length);
    const bossHp = Math.round(this.getRegularEnemyBaseHp() * arch.hpMult * playerHpScale * 1.5);
    const bossDmg = Math.max(10, Math.round((6 + this.wave * 0.55) * dangerDef.enemyDmgMult * 2));
    const bossSpeed = arch.speed * dangerDef.enemySpeedMult * 1.5;

    soundEngine.playBossSpawn();
    this.screenShake = 11;
    this.showToast(isBossRush ? `BOSS ${this.wave}/${BOSS_RUSH_WAVES}: ${bossName}` : `BOSS: ${bossName}`);
    this.enemies.push({
      id: this.nextEnemyId++,
      kind: 'boss',
      bossArchetypeId: archId,
      x: this.arenaW / 2,
      y: Math.max(160, this.arenaH * 0.24),
      vx: 0,
      vy: 0,
      radius: arch.radius,
      hp: bossHp,
      maxHp: bossHp,
      speed: bossSpeed,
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
      bossAttackLabel: archId === 'chrono_rind' ? 'Phase I: Gravity Collapse' : 'Preparing',
      bossShieldTimer: 0,
      chronoPhase: 0,
      chronoPhaseTimer: 9.0,
      chronoEchoTimer: 1.2,
      bossPhase: 1,
      bossPhaseFlash: 0,
      bossAfterimages: [],
      bossBaseSpeed: bossSpeed,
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

  // Fuel Technician stacking 1.25x team burning damage aura!
  private getTeamBurnMult(): number {
    let mult = 1;
    for (const pl of this.players) {
      if (CHARACTER_MAP[pl.characterId]?.isFuelTechnician) {
        mult *= 1.25;
      }
    }
    return mult;
  }

  private applyFuelToEnemy(e: Enemy, duration: number, ownerSlot: PlayerSlotIndex | -1) {
    e.fueledTimer = Math.max(e.fueledTimer ?? 0, duration);
    e.fueledOwnerSlot = ownerSlot;
  }

  private applyFuelToPlayer(target: PlayerState, duration: number, ownerSlot: PlayerSlotIndex | -1) {
    target.fueledTimer = Math.max(target.fueledTimer ?? 0, duration);
    target.fueledOwnerSlot = ownerSlot;
  }

  private applyBurnToEnemy(
    e: Enemy,
    duration: number,
    rawDps: number,
    ownerSlot: PlayerSlotIndex | -1,
    spreadGen: 0 | 1 = 0
  ) {
    const teamMult = this.getTeamBurnMult();
    const isFueled = (e.fueledTimer ?? 0) > 0;
    const shouldDouble = isFueled || Boolean(e.burnIsDouble && spreadGen === 0);
    const finalDur = isFueled ? duration * 2 : duration;
    const finalDps = Math.max(2, Math.round(rawDps * teamMult * (isFueled ? 2 : 1)));
    const wasBurning = e.burnTimer > 0;
    e.burnTimer = Math.max(e.burnTimer, finalDur);
    e.burnDps = Math.max(e.burnDps, finalDps);
    e.burnOwnerSlot = ownerSlot;
    e.burnSpreadGen = spreadGen;
    if (shouldDouble) e.burnIsDouble = true;
    if (!wasBurning) {
      this.save.totalBurnsApplied += 1;
      soundEngine.playBurnCrackle(isFueled);
    }
    if (isFueled) {
      e.fueledTimer = 0; // Consumed into Double Burning ignition!
      this.spawnRing(e.x, e.y, e.radius + 46, '#fde047');
      this.spawnText(e.x, e.y - e.radius - 16, 'DOUBLE BURN!', '#fef08a', 12);
      // Rapid spread capped to 1 generation so it NEVER chains infinitely!
      if (spreadGen === 0) {
        for (const other of this.enemies) {
          if (other.id !== e.id && other.hp > 0 && Math.hypot(other.x - e.x, other.y - e.y) <= 175 + other.radius) {
            this.applyBurnToEnemy(other, duration * 1.4, rawDps * 1.25, ownerSlot, 1);
          }
        }
      }
    }
  }

  private applyBurnToPlayer(
    target: PlayerState,
    duration: number,
    rawDps: number,
    ownerSlot: PlayerSlotIndex | -1,
    spreadGen: 0 | 1 = 0
  ) {
    const teamMult = this.getTeamBurnMult();
    const isFueled = (target.fueledTimer ?? 0) > 0;
    const finalDur = isFueled ? duration * 2 : duration;
    const finalDps = Math.max(2, Math.round(rawDps * teamMult * (isFueled ? 2 : 1)));
    target.burnTimer = Math.max(target.burnTimer ?? 0, finalDur);
    target.burnDps = Math.max(target.burnDps ?? 0, finalDps);
    target.burnOwnerSlot = ownerSlot;
    if (isFueled) {
      target.burnIsDouble = true;
      target.fueledTimer = 0;
      this.spawnRing(target.x, target.y, 70, '#fde047');
      this.spawnText(target.x, target.y - 36, 'DOUBLE BURN!', '#fef08a', 12);
      if (spreadGen === 0) {
        for (const other of this.players) {
          if (other.slot !== target.slot && other.alive && other.vsTeam === target.vsTeam && Math.hypot(other.x - target.x, other.y - target.y) <= 165) {
            this.applyBurnToPlayer(other, duration, rawDps, ownerSlot, 1);
          }
        }
      }
    }
    soundEngine.playBurnCrackle(isFueled);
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
      if ((e.fueledTimer ?? 0) > 0) e.fueledTimer = Math.max(0, (e.fueledTimer ?? 0) - dt);
      if (e.burnTimer > 0) {
        e.burnTimer -= dt;
        e.burnTickAccum = (e.burnTickAccum ?? 0) + dt;
        // Discrete 1-second crackling burn ticks (works on bosses too!)
        if (e.burnTickAccum >= 1.0) {
          e.burnTickAccum -= 1.0;
          const bDmg = Math.max(1, Math.round(e.burnDps));
          e.hp -= bDmg;
          this.save.totalBurnTicks += 1;
          soundEngine.playBurnCrackle(Boolean(e.burnIsDouble));
          this.spawnText(e.x, e.y - e.radius - 8, `${bDmg}`, e.burnIsDouble ? '#fef08a' : '#ff7847', e.burnIsDouble ? 13 : 11);
          // Rapid Double-Burn spread ONLY from gen-0 (never infinite chain!)
          if (e.burnIsDouble && e.burnSpreadGen === 0) {
            for (const other of this.enemies) {
              if (other.id !== e.id && other.hp > 0 && other.burnTimer <= 0 && Math.hypot(other.x - e.x, other.y - e.y) <= 135 + other.radius) {
                this.applyBurnToEnemy(other, Math.max(2.5, e.burnTimer * 0.7), e.burnDps * 0.75, e.burnOwnerSlot, 1);
              }
            }
          }
          if (e.hp <= 0) {
            this.killEnemy(e, e.burnOwnerSlot === -1 ? 0 : e.burnOwnerSlot, false);
            this.enemies.splice(i, 1);
            continue;
          }
        }
        if (e.burnTimer <= 0) {
          e.burnIsDouble = false;
          e.burnSpreadGen = 0;
        }
      }

      let slimeSlow = 1;
      for (const pl of this.pools) {
        if (pl.isSlimeTrail && pl.slowPct && Math.hypot(e.x - pl.x, e.y - pl.y) <= pl.radius + e.radius * 0.7) {
          slimeSlow = Math.min(slimeSlow, 1 - pl.slowPct);
        }
      }
      // Realm & Necromancer status timers & Spores / Wither tick effects
      if ((e.cursedTimer ?? 0) > 0) e.cursedTimer = Math.max(0, (e.cursedTimer ?? 0) - dt);
      if ((e.starMarkedTimer ?? 0) > 0) e.starMarkedTimer = Math.max(0, (e.starMarkedTimer ?? 0) - dt);
      if ((e.slaggedTimer ?? 0) > 0) e.slaggedTimer = Math.max(0, (e.slaggedTimer ?? 0) - dt);
      if ((e.soulBoundTimer ?? 0) > 0) e.soulBoundTimer = Math.max(0, (e.soulBoundTimer ?? 0) - dt);
      if ((e.witherTimer ?? 0) > 0) {
        e.witherTimer = Math.max(0, (e.witherTimer ?? 0) - dt);
        e.witherAmount = clamp((e.witherAmount ?? 0) + dt * 0.14, 0, 1);
        if (Math.random() < 0.38) {
          this.particles.push({
            x: e.x + randRange(-e.radius * 0.65, e.radius * 0.65),
            y: e.y + randRange(-e.radius * 0.35, e.radius * 0.45),
            vx: randRange(-14, 14),
            vy: randRange(-48, -22),
            size: randRange(3, 6.2),
            shape: 'circle',
            life: 0.48,
            maxLife: 0.48,
            color: Math.random() < 0.55 ? '#3ee89b' : '#14532d',
          });
        }
        if (e.witherTimer <= 0) e.witherAmount = Math.max(0, (e.witherAmount ?? 0) - 0.5);
      } else if ((e.witherAmount ?? 0) > 0) {
        e.witherAmount = Math.max(0, (e.witherAmount ?? 0) - dt * 0.6);
      }
      if ((e.reactionCooldown ?? 0) > 0) e.reactionCooldown = Math.max(0, (e.reactionCooldown ?? 0) - dt);
      if ((e.sporedTimer ?? 0) > 0) {
        e.sporedTimer = Math.max(0, (e.sporedTimer ?? 0) - dt);
        e.sporeTickAccum = (e.sporeTickAccum ?? 0) + dt;
        if (e.sporeTickAccum >= 1.15) {
          e.sporeTickAccum -= 1.15;
          const spOwner = e.sporedOwnerSlot !== undefined && e.sporedOwnerSlot !== -1 ? this.players[e.sporedOwnerSlot] : null;
          const spDmg = Math.max(2, Math.round(3 + this.wave * 0.9 + (spOwner?.stats.mycelium ?? 0) * 0.35));
          e.hp -= spDmg;
          this.spawnText(e.x, e.y - e.radius - 6, `${spDmg}`, '#5eead4', 10);
          if (e.hp <= 0) {
            this.killEnemy(e, e.sporedOwnerSlot === -1 || e.sporedOwnerSlot === undefined ? 0 : e.sporedOwnerSlot, false);
            this.enemies.splice(i, 1);
            continue;
          }
        }
      }

      const sporeSlow = (e.sporedTimer ?? 0) > 0 ? 0.78 : 1;
      const slowMult = (e.chillTimer > 0 ? 0.56 : 1) * slimeSlow * sporeSlow;
      e.wobble += dt * (e.kind === 'wasp' ? 14 : 7.5) * slowMult;
      e.jumpPhase += dt * 5.2 * slowMult;

      const realTarget = this.getNearestAlivePlayer(e.x, e.y);
      if (!realTarget) continue;

      // Phantasm illusions distract nearby enemies!
      let targetX = realTarget.x;
      let targetY = realTarget.y;
      let targetIllusion: PhantasmIllusion | null = null;
      if (this.illusions.length > 0 && e.kind !== 'boss') {
        let bestD2 = distSq(e.x, e.y, realTarget.x, realTarget.y);
        for (const il of this.illusions) {
          const d2 = distSq(e.x, e.y, il.x, il.y);
          if (d2 < bestD2 * 1.65) {
            bestD2 = d2;
            targetX = il.x;
            targetY = il.y;
            targetIllusion = il;
          }
        }
      }

      const dx = targetX - e.x;
      const dy = targetY - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const toPlayerAngle = Math.atan2(dy, dx);
      e.facingAngle = toPlayerAngle;

      // TRICKSTER CONFUSION: wandering in random directions!
      if ((e.confusedTimer ?? 0) > 0 && e.kind !== 'boss') {
        e.confusedTimer = (e.confusedTimer ?? 0) - dt;
        e.confuseStepTimer = (e.confuseStepTimer ?? 0) - dt;
        if (e.confuseStepTimer <= 0) {
          e.confuseStepTimer = 0.42;
          e.confuseDirAngle = Math.random() * Math.PI * 2;
        }
        const ca = e.confuseDirAngle ?? 0;
        e.facingAngle = ca;
        e.vx += (Math.cos(ca) * e.speed * 0.92 - e.vx) * Math.min(1, dt * 6);
        e.vy += (Math.sin(ca) * e.speed * 0.92 - e.vy) * Math.min(1, dt * 6);
        const clampedC = this.clampToArena(e.x + e.vx * dt, e.y + e.vy * dt, e.radius);
        e.x = clampedC.x;
        e.y = clampedC.y;
        continue;
      }

      if (targetIllusion && dist <= e.radius + targetIllusion.radius + 6) {
        targetIllusion.hp -= Math.max(1, e.damage * dt * 2.4);
      }

      if (e.kind === 'boss') {
        this.updateBossBehavior(e, realTarget, toPlayerAngle, dt * slowMult);
      } else if (e.kind === 'charger' || e.kind === 'elite' || e.kind === 'zoomer_blob' || e.kind === 'sawgear' || e.kind === 'glass_brute') {
        this.updateChargerBehavior(e, dx, dy, dist, dt * slowMult);
      } else if (e.kind === 'spitter' || e.kind === 'jelly_puff' || e.kind === 'mirror_orb' || e.kind === 'microwave_zapper') {
        const desired = dist < 230 ? -0.55 : dist > 340 ? 0.8 : 0.05;
        e.vx += ((dx / dist) * e.speed * desired - e.vx) * Math.min(1, dt * 5);
        e.vy += ((dy / dist) * e.speed * desired - e.vy) * Math.min(1, dt * 5);
        e.attackCooldown -= dt;
        if (e.attackCooldown <= 0) {
          e.attackCooldown = e.kind === 'microwave_zapper' ? 2.2 : e.kind === 'mirror_orb' ? 2.3 : e.kind === 'jelly_puff' ? 2.4 : 2.6;
          if (e.kind === 'microwave_zapper') {
            this.spawnEnemyProjectile(e.x, e.y, toPlayerAngle - 0.14, 285, e.damage, '#ffe066', 7);
            this.spawnEnemyProjectile(e.x, e.y, toPlayerAngle + 0.14, 285, e.damage, '#ffe066', 7);
          } else {
            this.spawnEnemyProjectile(
              e.x,
              e.y,
              toPlayerAngle,
              e.kind === 'mirror_orb' ? 300 : e.kind === 'jelly_puff' ? 245 : 260,
              e.damage,
              e.kind === 'mirror_orb' ? '#9cf2ff' : e.kind === 'jelly_puff' ? '#ff7eb6' : '#b26ef5',
              e.kind === 'jelly_puff' ? 9 : 7
            );
          }
        }
      } else if (e.kind === 'vacuum_pulser') {
        e.vx += ((dx / dist) * e.speed * 0.72 - e.vx) * Math.min(1, dt * 5);
        e.vy += ((dy / dist) * e.speed * 0.72 - e.vy) * Math.min(1, dt * 5);
        e.attackCooldown -= dt;
        if (e.attackCooldown <= 0 && dist < 340 && !targetIllusion && (realTarget.skyFlightTimer ?? 0) <= 0) {
          e.attackCooldown = 2.6;
          this.spawnRing(e.x, e.y, 130, '#88d6ff');
          const pullA = Math.atan2(e.y - realTarget.y, e.x - realTarget.x);
          realTarget.vx += Math.cos(pullA) * 280;
          realTarget.vy += Math.sin(pullA) * 280;
        }
      } else if (e.kind === 'prism_stalker') {
        e.attackCooldown -= dt;
        if (e.attackCooldown <= 0 && dist > 130) {
          e.attackCooldown = 2.7;
          this.spawnRing(e.x, e.y, 26, '#c8f6ff');
          const blink = this.clampToArena(e.x + (dx / dist) * 120, e.y + (dy / dist) * 120, e.radius);
          e.x = blink.x;
          e.y = blink.y;
          this.spawnRing(e.x, e.y, 32, '#d8b4ff');
        }
        e.vx += ((dx / dist) * e.speed - e.vx) * Math.min(1, dt * 6);
        e.vy += ((dy / dist) * e.speed - e.vy) * Math.min(1, dt * 6);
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
    if (e.bossLaserTimer > 0 && e.bossArchetypeId !== 'chrono_rind') {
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

    if ((e.bossArmRecoil ?? 0) > 0) e.bossArmRecoil = Math.max(0, (e.bossArmRecoil ?? 0) - dt * 5);

    // THE OLD MECH: Active Grab & Wall Throw!
    if ((e.bossGrabTimer ?? 0) > 0) {
      e.bossGrabTimer = (e.bossGrabTimer ?? 0) - dt;
      const gs = e.bossGrabSlot ?? -1;
      const grabbed = gs >= 0 ? this.players[gs] : null;
      if (grabbed && grabbed.alive) {
        grabbed.x = e.x + Math.cos(toPlayerAngle) * (e.radius + 16);
        grabbed.y = e.y + Math.sin(toPlayerAngle) * (e.radius + 16);
        grabbed.grabbedTimer = 0.12;
        if (e.bossGrabTimer <= 0) {
          // Throw violently toward the nearest arena wall!
          const dLeft = grabbed.x;
          const dRight = this.arenaW - grabbed.x;
          const dTop = grabbed.y;
          const dBot = this.arenaH - grabbed.y;
          const mn = Math.min(dLeft, dRight, dTop, dBot);
          const ang =
            mn === dLeft ? Math.PI : mn === dRight ? 0 : mn === dTop ? -Math.PI / 2 : Math.PI / 2;
          grabbed.grabbedTimer = 0;
          grabbed.thrownVx = Math.cos(ang) * 960;
          grabbed.thrownVy = Math.sin(ang) * 960;
          grabbed.thrownTimer = 0.55;
          e.bossGrabSlot = -1;
          e.bossArmRecoil = 1.0;
          soundEngine.playShoot(true);
          this.spawnText(grabbed.x, grabbed.y - 26, 'THROWN!', '#ff8243', 14);
        }
      } else {
        e.bossGrabTimer = 0;
        e.bossGrabSlot = -1;
      }
      return;
    }

    // THE OLD MECH: Mechanical Legs Sky Leap & Crash Shockwave!
    if ((e.bossJumpTimer ?? 0) > 0) {
      e.bossJumpTimer = (e.bossJumpTimer ?? 0) - dt;
      const p = clamp(1 - e.bossJumpTimer / 1.4, 0, 1);
      e.bossJumpHeight = Math.sin(p * Math.PI) * 190;
      const tx = e.bossJumpTargetX ?? target.x;
      const ty = e.bossJumpTargetY ?? target.y;
      e.x += (tx - e.x) * Math.min(1, dt * 4.5);
      e.y += (ty - e.y) * Math.min(1, dt * 4.5);
      e.bossAttackLabel = 'Rocket Jump Slam!';
      if (e.bossJumpTimer <= 0) {
        e.bossJumpHeight = 0;
        this.screenShake = 14;
        soundEngine.playShoot(true);
        this.spawnRing(e.x, e.y, 240, '#ffaa44');
        this.spawnRing(e.x, e.y, 165, '#ff5c72');
        for (const pl of this.players) {
          if (pl.alive && Math.hypot(pl.x - e.x, pl.y - e.y) <= 240) {
            this.damagePlayer(pl, e.damage + 4, e.x, e.y, e);
          }
        }
        e.attackCooldown = 1.9;
      }
      return;
    }

    e.vx += (Math.cos(toPlayerAngle) * e.speed * 0.72 - e.vx) * Math.min(1, dt * 4);
    e.vy += (Math.sin(toPlayerAngle) * e.speed * 0.72 - e.vy) * Math.min(1, dt * 4);

    // === 3-PHASE BOSS ESCALATION (100% -> 66% ENRAGED -> 33% APEX) ===
    const hpRatio = e.maxHp > 0 ? e.hp / e.maxHp : 1;
    const prevPhase: 1 | 2 | 3 = e.bossPhase ?? 1;
    const nextPhase: 1 | 2 | 3 = hpRatio <= 0.33 ? 3 : hpRatio <= 0.66 ? 2 : 1;
    if ((e.bossPhaseFlash ?? 0) > 0) e.bossPhaseFlash = Math.max(0, (e.bossPhaseFlash ?? 0) - dt);
    if (nextPhase > prevPhase) {
      e.bossPhase = nextPhase;
      e.bossPhaseFlash = 0.85;
      const isApex = nextPhase === 3;
      const baseSpd = e.bossBaseSpeed ?? e.speed;
      e.speed = baseSpd * (isApex ? 1.42 : 1.2);
      this.screenShake = Math.max(this.screenShake, isApex ? 15 : 10);
      this.spawnRing(e.x, e.y, isApex ? 280 : 210, isApex ? '#ff2a5f' : '#ff9d2e');
      this.spawnRing(e.x, e.y, isApex ? 190 : 140, '#ffd166');
      soundEngine.playUnlock();
      const label = isApex ? 'PHASE III · APEX!' : 'PHASE II · ENRAGED!';
      e.bossAttackLabel = label;
      this.spawnText(e.x, e.y - e.radius - 30, label, isApex ? '#ff4d6d' : '#ffaa33', 17);
      this.showToast(`${label}`);
    }
    const curPhase: 1 | 2 | 3 = e.bossPhase ?? 1;
    // Update trailing afterimages in Phase II & III
    if (!e.bossAfterimages) e.bossAfterimages = [];
    for (let ai = e.bossAfterimages.length - 1; ai >= 0; ai--) {
      e.bossAfterimages[ai].alpha -= dt * (curPhase === 3 ? 2.4 : 3.2);
      if (e.bossAfterimages[ai].alpha <= 0) e.bossAfterimages.splice(ai, 1);
    }
    if (curPhase >= 2 && Math.hypot(e.vx, e.vy) > 95 && Math.random() < (curPhase === 3 ? 0.52 : 0.25)) {
      e.bossAfterimages.push({ x: e.x, y: e.y, alpha: curPhase === 3 ? 0.52 : 0.3 });
      if (e.bossAfterimages.length > 7) e.bossAfterimages.shift();
    }
    const isD5Eclipse = this.lobby.mode === 'standard' && this.danger === 5;
    const phaseCdMult = curPhase === 3 ? (isD5Eclipse ? 0.52 : 0.62) : curPhase === 2 ? (isD5Eclipse ? 0.7 : 0.78) : 1;

    if ((e.bossShieldTimer ?? 0) > 0) e.bossShieldTimer = Math.max(0, (e.bossShieldTimer ?? 0) - dt);

    const archId: BossArchetypeId =
      e.bossArchetypeId ??
      (this.lobby.mode === 'blob_madness'
        ? 'king_blobfish'
        : this.lobby.mode === 'mirror_arena'
          ? 'prism_sovereign'
          : this.lobby.mode === 'junkyard'
            ? 'old_mech'
            : this.lobby.mode === 'gym'
              ? 'big_al'
              : this.lobby.mode === 'graveyard'
                ? 'lord_sepulcher'
                : (['melon_monarch', 'bramble_king', 'cinder_sovereign', 'storm_conductor', 'eclipse_warden', 'abyssal_apex'][this.danger] as BossArchetypeId) ?? 'melon_monarch');

    if (archId !== 'chrono_rind') {
      e.attackCooldown -= dt;
      if (e.attackCooldown > 0) return;
    } else {
      e.attackCooldown -= dt;
    }

    // THE GRAVEYARD BONUS BOSS: LORD SEPULCHER (5 Signature Necromancer Moves!)
    if (archId === 'lord_sepulcher') {
      const move = e.bossMoveIdx % 5;
      e.bossMoveIdx += 1;
      const dmg = Math.max(10, Math.round(e.damage * (curPhase === 3 ? 1.25 : 1)));
      if (move === 0) {
        // 1. Rising Headstones: erupts stone mortar circles beneath players
        e.bossAttackLabel = 'Rising Headstones';
        this.spawnText(e.x, e.y - e.radius - 20, 'RISING HEADSTONES', '#9cf6d9', 14);
        soundEngine.playSignatureAbility('grave_bell');
        const count = curPhase >= 2 ? 5 : 3;
        for (let k = 0; k < count; k++) {
          const jitter = k === 0 ? 0 : randRange(65, 195);
          const ja = Math.random() * Math.PI * 2;
          const pos = this.clampToArena(target.x + Math.cos(ja) * jitter, target.y + Math.sin(ja) * jitter, 54);
          this.delayedMortars.push({
            fromPlayer: false,
            ownerSlot: -1,
            x: pos.x,
            y: pos.y,
            radius: curPhase === 3 ? 88 : 74,
            damage: dmg,
            timer: 0.95 + k * 0.14,
            duration: 0.95 + k * 0.14,
            color: '#3ee89b',
          });
        }
        e.attackCooldown = 2.7 * phaseCdMult;
      } else if (move === 1) {
        // 2. Soul-Lantern Sweep: twin spectral fan volleys
        e.bossAttackLabel = 'Soul-Lantern Sweep';
        this.spawnText(e.x, e.y - e.radius - 20, 'SOUL-LANTERN SWEEP', '#3ee89b', 14);
        const rays = curPhase === 3 ? 12 : curPhase === 2 ? 10 : 8;
        for (let k = 0; k < rays; k++) {
          const a = toPlayerAngle + ((k - (rays - 1) / 2) * 0.2);
          this.spawnEnemyProjectile(e.x, e.y, a, 290 + curPhase * 28, dmg, '#3ee89b', 9);
        }
        soundEngine.playShoot(true);
        e.attackCooldown = 2.3 * phaseCdMult;
      } else if (move === 2) {
        // 3. Bell of Awakening: tolls loudly and raises skeletal acolytes
        e.bossAttackLabel = 'Bell of Awakening';
        this.spawnText(e.x, e.y - e.radius - 20, 'BELL OF AWAKENING', '#c9c2b2', 14);
        this.spawnRing(e.x, e.y, 190, '#3ee89b');
        soundEngine.playSignatureAbility('grave_bell');
        const acolytes = this.enemies.filter((ot) => ot.kind !== 'boss').length;
        if (acolytes < 8) {
          const spawns = curPhase === 3 ? 4 : 3;
          for (let k = 0; k < spawns; k++) {
            const sa = (Math.PI * 2 * k) / spawns + this.runTimeSec;
            const pos = this.clampToArena(e.x + Math.cos(sa) * 95, e.y + Math.sin(sa) * 95, 24);
            this.telegraphs.push({ x: pos.x, y: pos.y, kind: k % 2 === 0 ? 'shadow_stalker' : 'arc_wisp', timer: 0.7, duration: 0.7 });
          }
        }
        e.attackCooldown = 3.0 * phaseCdMult;
      } else if (move === 3) {
        // 4. Reaper's Dash: fast phantom lunge leaving spectral orb trail
        e.bossAttackLabel = "Reaper's Dash";
        this.spawnText(e.x, e.y - e.radius - 20, "REAPER'S DASH", '#9cf6d9', 14);
        e.chargeDirX = Math.cos(toPlayerAngle);
        e.chargeDirY = Math.sin(toPlayerAngle);
        e.vx = e.chargeDirX * (560 + curPhase * 70);
        e.vy = e.chargeDirY * (560 + curPhase * 70);
        e.charging = true;
        e.stateTimer = 0.55;
        this.spawnRing(e.x, e.y, 92, '#3ee89b');
        soundEngine.playDash();
        e.attackCooldown = 2.5 * phaseCdMult;
      } else {
        // 5. Grave Siphon: green-smoke tether siphoning life toward Lord Sepulcher
        e.bossAttackLabel = 'Grave Siphon';
        this.spawnText(e.x, e.y - e.radius - 20, 'GRAVE SIPHON', '#3ee89b', 15);
        soundEngine.playSignatureAbility('soul_drain');
        const siphonDist = 360;
        for (const pl of this.players) {
          if (!pl.alive) continue;
          if (Math.hypot(pl.x - e.x, pl.y - e.y) <= siphonDist) {
            this.soulDrainTethers.push({
              fromX: pl.x, fromY: pl.y, toX: e.x, toY: e.y,
              targetPlayerSlot: pl.slot,
              life: 0.95, maxLife: 0.95, color: '#3ee89b', isBoss: true, seed: Math.random() * 100,
            });
            pl.witherTimer = Math.max(pl.witherTimer ?? 0, 1.4);
            pl.witherAmount = Math.min(1, (pl.witherAmount ?? 0) + 0.35);
            this.damagePlayer(pl, Math.max(6, Math.round(dmg * 0.72)), e.x, e.y, e);
            e.hp = Math.min(e.maxHp, e.hp + Math.round(e.maxHp * 0.015));
          }
        }
        for (let k = 0; k < (curPhase === 3 ? 12 : 8); k++) {
          const a = (Math.PI * 2 * k) / (curPhase === 3 ? 12 : 8) + this.runTimeSec;
          this.spawnEnemyProjectile(e.x, e.y, a, 240, dmg, '#9cf6d9', 8);
        }
        e.attackCooldown = 2.8 * phaseCdMult;
      }
      return;
    }

    // BRAND-NEW BOSS RUSH W11 FINALE: CHRONO-RIND SOVEREIGN (3-Phase Gimmick!)
    if (archId === 'chrono_rind') {
      e.chronoPhaseTimer = (e.chronoPhaseTimer ?? 9.0) - dt;
      if (e.chronoPhaseTimer <= 0) {
        e.chronoPhase = ((e.chronoPhase ?? 0) + 1) % 3;
        e.chronoPhaseTimer = 9.5;
        this.spawnRing(e.x, e.y, 260, '#ffd166');
        soundEngine.playUnlock();
        const phaseNames = ['Phase I: Gravity Collapse', 'Phase II: Time-Echo Replay', 'Phase III: Arena Divide'];
        e.bossAttackLabel = phaseNames[e.chronoPhase];
        this.spawnText(e.x, e.y - e.radius - 26, e.bossAttackLabel, '#ffd166', 15);
      }
      const cPhase = e.chronoPhase ?? 0;
      if (cPhase === 0) {
        // Gravity Pull inward toward boss center while sweeping twin opposite lasers!
        for (const pl of this.players) {
          if (!pl.alive) continue;
          const dx = this.arenaW / 2 - pl.x;
          const dy = this.arenaH / 2 - pl.y;
          const d = Math.hypot(dx, dy);
          if (d > 40) {
            pl.vx += (dx / d) * 145 * dt;
            pl.vy += (dy / d) * 145 * dt;
          }
        }
        e.bossLaserAngle += dt * 0.72;
        for (const offset of [0, Math.PI]) {
          const ang = e.bossLaserAngle + offset;
          const lx = e.x + Math.cos(ang) * 900;
          const ly = e.y + Math.sin(ang) * 900;
          this.beams.push({ x1: e.x, y1: e.y, x2: lx, y2: ly, color: '#e11d48', accent: '#ffd166', width: 13, life: 0.06, maxLife: 0.06 });
          for (const pl of this.players) {
            if (!pl.alive) continue;
            const pdx = pl.x - e.x;
            const pdy = pl.y - e.y;
            const proj = pdx * Math.cos(ang) + pdy * Math.sin(ang);
            if (proj > 0 && proj < 900 && Math.abs(-pdx * Math.sin(ang) + pdy * Math.cos(ang)) <= pl.radius + 9) {
              this.damagePlayer(pl, e.damage, e.x, e.y, e);
            }
          }
        }
      } else if (cPhase === 1) {
        // Time-Echo Replay: marks each player's position with a ticking golden echo blast!
        e.chronoEchoTimer = (e.chronoEchoTimer ?? 0.9) - dt;
        if (e.chronoEchoTimer <= 0) {
          e.chronoEchoTimer = 1.05;
          for (const pl of this.players) {
            if (!pl.alive) continue;
            this.chronoEchoes.push({ x: pl.x, y: pl.y, timer: 1.15, maxTimer: 1.15, radius: 108, damage: e.damage });
          }
          soundEngine.playZap();
        }
      } else if (cPhase === 2) {
        // Arena Divide + spiral meteors!
        e.attackCooldown -= dt * (curPhase === 3 ? 0.9 : 0.45);
        if (e.attackCooldown <= 0) {
          e.attackCooldown = 1.55 * phaseCdMult;
          const horizontal = (e.bossMoveIdx % 2) === 0;
          e.bossMoveIdx += 1;
          const lanes = 3;
          for (let l = 0; l < lanes; l++) {
            const frac = (l + 0.5) / lanes;
            const cx = horizontal ? this.arenaW * (0.2 + l * 0.3) : target.x + (l - 1) * 260;
            const cy = horizontal ? target.y + (l - 1) * 210 : this.arenaH * frac;
            this.delayedMortars.push({
              fromPlayer: false,
              ownerSlot: -1,
              x: clamp(cx, 120, this.arenaW - 120),
              y: clamp(cy, 120, this.arenaH - 120),
              radius: 112,
              damage: e.damage,
              timer: 1.0,
              duration: 1.0,
              color: '#e11d48',
            });
          }
          for (let k = 0; k < 14; k++) {
            const a = (Math.PI * 2 * k) / 14 + e.bossMoveIdx * 0.35;
            this.spawnEnemyProjectile(e.x, e.y, a, 285, Math.round(e.damage * 0.85), '#ffd166', 10);
          }
          soundEngine.playShoot(true);
        }
      }
      // Chrono-Rind Sovereign's 5 brand-new unique clockwork moves woven between phases!
      if (e.attackCooldown <= 0 && cPhase !== 2) {
        const crMoves = ['cr_pendulum_sweep', 'cr_rewind_snap', 'cr_sand_vortex', 'cr_freeze_pulse', 'cr_grand_chime'];
        const cm = crMoves[e.bossMoveIdx % crMoves.length];
        e.bossMoveIdx += 1;
        e.attackCooldown = 2.6 * phaseCdMult;
        this.executeUniqueBossMove(e, target, toPlayerAngle, cm, curPhase);
      }
      return;
    }

    const isBlobBoss = archId === 'king_blobfish';
    const isMirrorBoss = archId === 'prism_sovereign';
    const isJunkBoss = archId === 'old_mech';
    const isGymBoss = archId === 'big_al';
    const effDanger = archId === 'melon_monarch' ? 0 : archId === 'bramble_king' ? 1 : archId === 'cinder_sovereign' ? 2 : archId === 'storm_conductor' ? 3 : archId === 'eclipse_warden' ? 4 : archId === 'abyssal_apex' ? 5 : this.danger;

    // 5 brand-new UNIQUE moves per boss (55 distinct moves total, zero overlap!)
    const moves: string[] = isGymBoss
      ? ['ba_plate_frisbee', 'gym_flex_shield', 'ba_shaker_spray', 'gym_barbell_charge', 'ba_chalk_blind', 'ba_drop_set', 'gym_kettlebells', 'ba_max_rep_quake']
      : isJunkBoss
        ? ['om_sawblade_toss', 'mech_missiles', 'om_piston_punch', 'mech_leap', 'om_oil_ignite', 'mech_grab', 'om_magnet_sweep', 'om_steam_vent']
        : isMirrorBoss
          ? ['ps_refract_beam', 'prism_laser', 'ps_kaleido_lock', 'mirror_decoys', 'ps_diamond_spear', 'ps_mirror_blink', 'shard_nova', 'ps_glass_rain']
          : isBlobBoss
            ? ['kb_belly_wave', 'kb_suction_gulp', 'kb_bubble_cluster', 'fan', 'kb_squish_slap', 'kb_bloblet_spit', 'mortar']
            : effDanger === 0
              ? ['mm_seed_curtain', 'mm_rind_ricochet', 'mm_volley_cross', 'mm_vine_snare', 'mm_crown_spin', 'dash']
              : effDanger === 1
                ? ['bk_thorn_lash', 'bk_hedge_maze', 'bk_briar_mines', 'bk_splinter_boom', 'bk_root_quake', 'dash']
                : effDanger === 2
                  ? ['cs_magma_wave', 'cs_ash_pillars', 'cs_ember_rain', 'cs_sulfur_cloud', 'cs_volcanic_fork']
                  : effDanger === 3
                    ? ['sc_chain_tether', 'sc_twin_coil', 'sc_static_prison', 'sc_skybolt_tri', 'sc_overload']
                    : effDanger === 4
                      ? ['ew_phantom_split', 'ew_crescent_fan', 'ew_horizon_lance', 'ew_orbit_moons', 'ew_midnight_implode']
                      : ['aa_singularity_pull', 'aa_star_wheel', 'aa_rift_tear', 'aa_ruin_hammer', 'aa_void_cascade'];

    const move = moves[e.bossMoveIdx % moves.length];
    e.bossMoveIdx += 1;
    const baseCd = isGymBoss ? 2.0 : isJunkBoss ? 2.05 : isMirrorBoss ? 1.95 : isBlobBoss ? 2.05 : Math.max(1.48, 2.35 - effDanger * 0.13);
    e.attackCooldown = baseCd * phaseCdMult;
    if (this.executeUniqueBossMove(e, target, toPlayerAngle, move, curPhase)) return;

    if (move === 'gym_dumbbells') {
      e.bossAttackLabel = 'Dumbbell Toss Barrage!';
      e.bossArmRecoil = 1.0;
      for (let k = -2; k <= 2; k++) {
        this.spawnEnemyProjectile(e.x, e.y, toPlayerAngle + k * 0.2, 340, e.damage + 2, '#94a3b8', 13);
      }
      soundEngine.playShoot(true);
    } else if (move === 'gym_flex_shield') {
      e.bossAttackLabel = 'Protein Flex Shield! (55% DR)';
      e.bossShieldTimer = 3.2;
      this.spawnRing(e.x, e.y, 118, '#fbbf24');
      soundEngine.playUnlock();
    } else if (move === 'gym_barbell_charge') {
      e.bossAttackLabel = 'Heavy Barbell Charge!';
      const na = Math.atan2(target.y - e.y, target.x - e.x);
      e.chargeDirX = Math.cos(na);
      e.chargeDirY = Math.sin(na);
      e.chargeWindup = 0.52;
    } else if (move === 'gym_kettlebells') {
      e.bossAttackLabel = 'Kettlebell Drop Mortars!';
      for (let k = 0; k < 5; k++) {
        const px = k === 0 ? target.x : clamp(target.x + randRange(-230, 230), 90, this.arenaW - 90);
        const py = k === 0 ? target.y : clamp(target.y + randRange(-180, 180), 90, this.arenaH - 90);
        this.delayedMortars.push({
          fromPlayer: false,
          ownerSlot: -1,
          x: px,
          y: py,
          radius: 92,
          damage: e.damage + 4,
          timer: 0.92 + k * 0.14,
          duration: 0.92 + k * 0.14,
          color: '#ef4444',
        });
      }
      soundEngine.playShoot(true);
    } else if (move === 'gym_slam') {
      e.bossAttackLabel = 'Overhead Dead-Lift Slam!';
      e.bossArmRecoil = 1.0;
      this.screenShake = Math.max(this.screenShake, 12);
      this.spawnRing(e.x, e.y, 260, '#ef4444');
      this.spawnRing(e.x, e.y, 170, '#fbbf24');
      for (const pl of this.players) {
        if (pl.alive && Math.hypot(pl.x - e.x, pl.y - e.y) <= 260) {
          this.damagePlayer(pl, e.damage + 5, e.x, e.y, e);
        }
      }
      soundEngine.playShoot(true);
    } else if (move === 'mech_missiles') {
      e.bossAttackLabel = 'Left Arm: Missile Barrage!';
      e.bossArmRecoil = 1.0;
      for (let k = 0; k < 4; k++) {
        const px = k === 0 ? target.x : clamp(target.x + randRange(-210, 210), 80, this.arenaW - 80);
        const py = k === 0 ? target.y : clamp(target.y + randRange(-170, 170), 80, this.arenaH - 80);
        this.delayedMortars.push({
          fromPlayer: false,
          ownerSlot: -1,
          x: px,
          y: py,
          radius: 88,
          damage: e.damage + 4,
          timer: 0.95 + k * 0.15,
          duration: 0.95 + k * 0.15,
          color: '#ff6e2b',
        });
      }
      soundEngine.playShoot(true);
    } else if (move === 'mech_grab') {
      const distT = Math.hypot(target.x - e.x, target.y - e.y);
      if (distT <= 215 && (target.skyFlightTimer ?? 0) <= 0) {
        e.bossAttackLabel = 'Right Arm: GRAB & THROW!';
        e.bossGrabTimer = 0.55;
        e.bossGrabSlot = target.slot;
        this.spawnRing(target.x, target.y, 44, '#ff8243');
      } else {
        e.bossAttackLabel = 'Right Arm: Charge Slam!';
        const na = Math.atan2(target.y - e.y, target.x - e.x);
        e.chargeDirX = Math.cos(na);
        e.chargeDirY = Math.sin(na);
        e.chargeWindup = 0.52;
      }
    } else if (move === 'mech_leap') {
      e.bossJumpTimer = 1.4;
      e.bossJumpHeight = 0;
      e.bossJumpTargetX = clamp(target.x, 120, this.arenaW - 120);
      e.bossJumpTargetY = clamp(target.y, 120, this.arenaH - 120);
      e.bossAttackLabel = 'Rocket Jump Slam!';
      soundEngine.playDash();
    } else if (move === 'prism_laser') {
      e.bossAttackLabel = 'Prism Sweeping Laser!';
      e.bossLaserAngle = toPlayerAngle - 0.65;
      e.bossLaserTimer = 1.85;
      soundEngine.playZap();
    } else if (move === 'mirror_decoys') {
      e.bossAttackLabel = 'Shatter Mirror Swarm!';
      for (let k = 0; k < 3; k++) {
        const a = (Math.PI * 2 * k) / 3 + Math.random() * 0.4;
        const pos = this.clampToArena(e.x + Math.cos(a) * 95, e.y + Math.sin(a) * 95, 16);
        this.spawnEnemy('mini_shard', pos.x, pos.y);
      }
      this.spawnRing(e.x, e.y, 92, '#9cf2ff');
    } else if (move === 'shard_nova') {
      e.bossAttackLabel = 'Glass Shard Nova!';
      for (let k = 0; k < 14; k++) {
        const a = (Math.PI * 2 * k) / 14 + e.bossMoveIdx * 0.22;
        this.spawnEnemyProjectile(e.x, e.y, a, 285, e.damage, '#9cf2ff', 9);
      }
    } else if (move === 'dash' || move === 'blink_dash') {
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

  // === ALL 55 BRAND-NEW UNIQUE BOSS MOVES (5 EXCLUSIVE PER BOSS × 11 BOSSES) ===
  private executeUniqueBossMove(e: Enemy, target: PlayerState, ang: number, move: string, phase: 1 | 2 | 3): boolean {
    const pMult = phase === 3 ? 1.45 : phase === 2 ? 1.2 : 1;
    const extra = phase - 1;
    const fireRing = (n: number, spd: number, col: string, r = 9, off = 0, bounces = 0, dmgM = 1) => {
      for (let k = 0; k < n; k++) {
        const a = (Math.PI * 2 * k) / n + off;
        if (bounces > 0) {
          this.projectiles.push({ fromPlayer: false, ownerSlot: -1, x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, radius: r, damage: Math.round(e.damage * dmgM), life: 3.8, color: col, accent: '#fff', knockback: 0, bounces, pierce: 0, aoeRadius: 0, chillDuration: 0, crit: false, hitIds: new Set(), isBossOrb: true });
        } else {
          this.spawnEnemyProjectile(e.x, e.y, a, spd, Math.round(e.damage * dmgM), col, r);
        }
      }
    };
    const dropMortar = (x: number, y: number, r: number, t: number, col: string, dmgM = 1) => {
      this.delayedMortars.push({ fromPlayer: false, ownerSlot: -1, x: clamp(x, 85, this.arenaW - 85), y: clamp(y, 85, this.arenaH - 85), radius: r, damage: Math.round(e.damage * dmgM), timer: t, duration: t, color: col });
    };
    const spawnPool = (x: number, y: number, r: number, col: string, life = 4.2, dpsM = 0.55) => {
      this.pools.push({ fromPlayer: false, ownerSlot: -1, x: clamp(x, 90, this.arenaW - 90), y: clamp(y, 90, this.arenaH - 90), radius: r, dps: Math.max(2, Math.round(e.damage * dpsM)), life, maxLife: life, tickTimer: 0.35, color: col });
    };
    const shockHit = (rad: number, dmgM = 1, col = '#ffd166') => {
      this.spawnRing(e.x, e.y, rad, col);
      for (const pl of this.players) {
        if (pl.alive && Math.hypot(pl.x - e.x, pl.y - e.y) <= rad) this.damagePlayer(pl, Math.round(e.damage * dmgM), e.x, e.y, e);
      }
    };

    switch (move) {
      // 1. MELON MONARCH (Sunlit Meadow)
      case 'mm_seed_curtain':
        e.bossAttackLabel = 'Royal Seed Curtain!';
        for (let k = -4 - extra; k <= 4 + extra; k++) this.spawnEnemyProjectile(e.x + Math.cos(ang + Math.PI / 2) * k * 24, e.y + Math.sin(ang + Math.PI / 2) * k * 24, ang, 275 * pMult, e.damage, '#7ce85b', 8);
        soundEngine.playShoot(true); return true;
      case 'mm_rind_ricochet':
        e.bossAttackLabel = 'Rind Ricochet Toss!';
        fireRing(5 + extra * 2, 290, '#4ade80', 11, ang, 2); soundEngine.playShoot(false); return true;
      case 'mm_volley_cross':
        e.bossAttackLabel = 'Garden Volley Cross!';
        for (let d = 0; d < 4; d++) for (let s = 0; s < 3 + extra; s++) this.spawnEnemyProjectile(e.x, e.y, ang + (d * Math.PI) / 2, 210 + s * 58, e.damage, '#bef264', 8);
        soundEngine.playShoot(true); return true;
      case 'mm_vine_snare':
        e.bossAttackLabel = 'Monarch Vine Snare!';
        for (let k = 0; k < 3 + extra; k++) spawnPool(target.x + randRange(-140, 140), target.y + randRange(-110, 110), 62, '#4d7c0f', 4.6, 0.48);
        this.spawnRing(target.x, target.y, 120, '#84cc16'); return true;
      case 'mm_crown_spin':
        e.bossAttackLabel = 'Crown Spin Burst!';
        fireRing(10 + extra * 3, 250, '#f5be41', 9, e.wobble * 0.4); fireRing(6 + extra, 180, '#fde047', 10, e.wobble * 0.4 + 0.3);
        soundEngine.playUnlock(); return true;

      // 2. BRAMBLE KING (Amber Bramblewood)
      case 'bk_thorn_lash':
        e.bossAttackLabel = 'Thorn Lash Line!';
        for (let s = 1; s <= 5 + extra; s++) dropMortar(e.x + Math.cos(ang) * s * 90, e.y + Math.sin(ang) * s * 90, 56, 0.55 + s * 0.1, '#d97706');
        soundEngine.playShoot(true); return true;
      case 'bk_hedge_maze':
        e.bossAttackLabel = 'Hedge Maze Barrage!';
        for (let k = 0; k < 4 + extra; k++) spawnPool(randRange(160, this.arenaW - 160), randRange(160, this.arenaH - 160), 70, '#92400e', 5.2, 0.55);
        soundEngine.playDash(); return true;
      case 'bk_briar_mines':
        e.bossAttackLabel = 'Briar Seed Mines!';
        for (let k = 0; k < 4 + extra * 2; k++) dropMortar(target.x + randRange(-240, 240), target.y + randRange(-190, 190), 72, 1.35 + k * 0.08, '#f59e0b');
        return true;
      case 'bk_splinter_boom':
        e.bossAttackLabel = 'Splinter Boomerang!';
        for (let k = -1; k <= 1 + extra; k++) this.projectiles.push({ fromPlayer: false, ownerSlot: -1, x: e.x, y: e.y, vx: Math.cos(ang + k * 0.35) * 320, vy: Math.sin(ang + k * 0.35) * 320, radius: 10, damage: e.damage, life: 3.1, color: '#b45309', accent: '#fde68a', knockback: 0, bounces: 2, pierce: 0, aoeRadius: 0, chillDuration: 0, crit: false, hitIds: new Set(), isBossOrb: true });
        soundEngine.playShoot(true); return true;
      case 'bk_root_quake':
        e.bossAttackLabel = 'Root Quake Eruption!';
        this.screenShake = Math.max(this.screenShake, 11);
        shockHit(185 + extra * 35, 1.05, '#f59e0b'); fireRing(8 + extra * 2, 235, '#a16207', 9, ang); return true;

      // 3. CINDER SOVEREIGN (Cinder Bog)
      case 'cs_magma_wave':
        e.bossAttackLabel = 'Magma Wave Sweep!';
        for (let k = -3 - extra; k <= 3 + extra; k++) this.spawnEnemyProjectile(e.x, e.y, ang + k * 0.17, 250 + Math.abs(k) * 18, e.damage, '#fb923c', 12);
        soundEngine.playShoot(true); return true;
      case 'cs_ash_pillars':
        e.bossAttackLabel = 'Ash Pillar Row!';
        for (let k = -2; k <= 2; k++) dropMortar(target.x + k * 115, target.y, 68, 0.9 + Math.abs(k) * 0.14, '#f97316', 1.1);
        return true;
      case 'cs_ember_rain':
        e.bossAttackLabel = 'Sizzling Ember Rain!';
        for (let k = 0; k < 6 + extra * 2; k++) dropMortar(randRange(110, this.arenaW - 110), randRange(110, this.arenaH - 110), 66, 0.75 + k * 0.12, '#ea580c');
        soundEngine.playShoot(true); return true;
      case 'cs_sulfur_cloud':
        e.bossAttackLabel = 'Sulfur Cloud Ring!';
        for (let k = 0; k < 5 + extra; k++) { const a = (Math.PI * 2 * k) / (5 + extra); spawnPool(target.x + Math.cos(a) * 125, target.y + Math.sin(a) * 125, 58, '#c2410c', 5.0, 0.65); }
        return true;
      case 'cs_volcanic_fork':
        e.bossAttackLabel = 'Volcanic Fork Split!';
        for (let b = 0; b < 3; b++) for (let s = 0; s < 3 + extra; s++) this.spawnEnemyProjectile(e.x, e.y, ang + (b - 1) * 0.42, 230 + s * 48, e.damage, '#ff5c29', 9);
        soundEngine.playShoot(true); return true;

      // 4. STORM CONDUCTOR (Volt Foundry)
      case 'sc_chain_tether':
        e.bossAttackLabel = 'Chain Arc Tether!';
        this.beams.push({ x1: e.x, y1: e.y, x2: target.x, y2: target.y, color: '#38bdf8', accent: '#ffffff', width: 11, life: 0.28, maxLife: 0.28 });
        this.damagePlayer(target, Math.round(e.damage * 0.9), e.x, e.y, e);
        soundEngine.playZap(); return true;
      case 'sc_twin_coil':
        e.bossAttackLabel = 'Twin Coil Crossfire!';
        e.bossLaserAngle = ang - 0.55; e.bossLaserTimer = 1.45 + extra * 0.3;
        fireRing(6 + extra * 2, 310, '#38bdf8', 8, ang); soundEngine.playZap(); return true;
      case 'sc_static_prison':
        e.bossAttackLabel = 'Static Orb Prison!';
        for (let k = 0; k < 6 + extra; k++) { const a = (Math.PI * 2 * k) / (6 + extra); this.spawnEnemyProjectile(target.x + Math.cos(a) * 180, target.y + Math.sin(a) * 180, a + Math.PI, 155, e.damage, '#7dd3fc', 10); }
        soundEngine.playZap(); return true;
      case 'sc_skybolt_tri':
        e.bossAttackLabel = 'Skybolt Tri-Strike!';
        for (let k = 0; k < 3 + extra; k++) dropMortar(target.x + randRange(-95, 95), target.y + randRange(-80, 80), 82, 0.72 + k * 0.18, '#38bdf8', 1.15);
        return true;
      case 'sc_overload':
        e.bossAttackLabel = 'Feedback Overload!';
        this.screenShake = Math.max(this.screenShake, 12);
        shockHit(220 + extra * 30, 1.0, '#38bdf8'); fireRing(12 + extra * 3, 285, '#0ea5e9', 8, e.bossMoveIdx * 0.25);
        soundEngine.playZap(); return true;

      // 5. ECLIPSE WARDEN (Glacier Spire)
      case 'ew_phantom_split': {
        e.bossAttackLabel = 'Mirror Phantom Split!';
        const pAng = Math.random() * Math.PI * 2;
        const pos = this.clampToArena(target.x + Math.cos(pAng) * 230, target.y + Math.sin(pAng) * 230, e.radius);
        fireRing(8 + extra, 245, '#7dd3fc', 9, ang);
        this.spawnRing(e.x, e.y, 90, '#bae6fd'); e.x = pos.x; e.y = pos.y; this.spawnRing(e.x, e.y, 95, '#38bdf8');
        return true;
      }
      case 'ew_crescent_fan':
        e.bossAttackLabel = 'Crescent Blade Fan!';
        for (let k = -4; k <= 4; k++) this.spawnEnemyProjectile(e.x, e.y, ang + k * 0.16, 305 + (4 - Math.abs(k)) * 18, e.damage, '#e0f2fe', 10);
        soundEngine.playShoot(true); return true;
      case 'ew_horizon_lance':
        e.bossAttackLabel = 'Frozen Horizon Lance!';
        this.beams.push({ x1: e.x, y1: e.y, x2: e.x + Math.cos(ang) * 900, y2: e.y + Math.sin(ang) * 900, color: '#38bdf8', accent: '#f0f9ff', width: 18, life: 0.32, maxLife: 0.32 });
        for (const pl of this.players) {
          if (!pl.alive) continue;
          const proj = (pl.x - e.x) * Math.cos(ang) + (pl.y - e.y) * Math.sin(ang);
          const perp = Math.abs(-(pl.x - e.x) * Math.sin(ang) + (pl.y - e.y) * Math.cos(ang));
          if (proj > 0 && proj < 900 && perp <= pl.radius + 14) this.damagePlayer(pl, e.damage, e.x, e.y, e);
        }
        soundEngine.playZap(); return true;
      case 'ew_orbit_moons':
        e.bossAttackLabel = 'Twilight Orbiting Moons!';
        fireRing(6 + extra * 2, 260, '#93c5fd', 12, ang, 3); soundEngine.playUnlock(); return true;
      case 'ew_midnight_implode':
        e.bossAttackLabel = 'Midnight Implosion!';
        for (const pl of this.players) {
          if (!pl.alive) continue;
          const d = Math.hypot(e.x - pl.x, e.y - pl.y) || 1;
          pl.vx += ((e.x - pl.x) / d) * 320; pl.vy += ((e.y - pl.y) / d) * 320;
        }
        dropMortar(e.x, e.y, 195 + extra * 25, 0.9, '#38bdf8', 1.15); return true;

      // 6. ABYSSAL APEX MELON (Eclipse Sanctum)
      case 'aa_singularity_pull':
        e.bossAttackLabel = 'Singularity Seed Pull!';
        for (const pl of this.players) {
          if (!pl.alive) continue;
          const d = Math.hypot(e.x - pl.x, e.y - pl.y) || 1;
          pl.vx += ((e.x - pl.x) / d) * 380; pl.vy += ((e.y - pl.y) / d) * 380;
        }
        fireRing(10 + extra * 2, 210, '#c084fc', 10, ang, 1); soundEngine.playZap(); return true;
      case 'aa_star_wheel':
        e.bossAttackLabel = 'Cataclysm Star Wheel!';
        for (let arm = 0; arm < 5; arm++) for (let s = 1; s <= 3 + extra; s++) this.spawnEnemyProjectile(e.x, e.y, ang + (arm * Math.PI * 2) / 5 + s * 0.14, 190 + s * 55, e.damage, '#e879f9', 9);
        soundEngine.playShoot(true); return true;
      case 'aa_rift_tear':
        e.bossAttackLabel = 'Dimensional Rift Tear!';
        for (let k = 0; k < 4 + extra; k++) dropMortar(target.x + randRange(-210, 210), target.y + randRange(-170, 170), 86, 0.85 + k * 0.12, '#a855f7', 1.15);
        return true;
      case 'aa_ruin_hammer':
        e.bossAttackLabel = 'Ruin Hammer Drop!';
        this.screenShake = Math.max(this.screenShake, 15);
        shockHit(250 + extra * 35, 1.2, '#c084fc'); return true;
      case 'aa_void_cascade':
        e.bossAttackLabel = 'Void Nova Cascade!';
        fireRing(12 + extra * 3, 275, '#a855f7', 10, e.bossMoveIdx * 0.22, 2);
        spawnPool(target.x, target.y, 76, '#581c87', 4.8, 0.7); return true;

      // 7. KING BLOBFISH (Blob Madness)
      case 'kb_belly_wave':
        e.bossAttackLabel = 'Belly-Flop Tidal Wave!';
        this.screenShake = Math.max(this.screenShake, 12);
        shockHit(230 + extra * 35, 1.05, '#ff7eb6'); fireRing(10 + extra * 2, 260, '#ff9ed0', 12, ang); return true;
      case 'kb_suction_gulp':
        e.bossAttackLabel = 'Gooey Suction Gulp!';
        for (const pl of this.players) {
          if (!pl.alive) continue;
          const d = Math.hypot(e.x - pl.x, e.y - pl.y) || 1;
          pl.vx += ((e.x - pl.x) / d) * 340; pl.vy += ((e.y - pl.y) / d) * 340;
        }
        spawnPool(e.x, e.y, 125, '#f472b6', 4.5, 0.55); return true;
      case 'kb_bubble_cluster':
        e.bossAttackLabel = 'Bouncing Bubble Cluster!';
        fireRing(7 + extra * 2, 240, '#ff87c6', 14, ang, 3); soundEngine.playShoot(false); return true;
      case 'kb_squish_slap':
        e.bossAttackLabel = 'Squishy Slap Shock!';
        for (let k = -2 - extra; k <= 2 + extra; k++) dropMortar(e.x + Math.cos(ang + k * 0.28) * 185, e.y + Math.sin(ang + k * 0.28) * 185, 82, 0.8, '#ec4899');
        return true;
      case 'kb_bloblet_spit':
        e.bossAttackLabel = 'Bloblet Spit Swarm!';
        for (let k = 0; k < 2 + extra; k++) {
          const pos = this.clampToArena(e.x + Math.cos(ang + k * 1.4) * 90, e.y + Math.sin(ang + k * 1.4) * 90, 18);
          this.spawnEnemy('baby_blob', pos.x, pos.y);
        }
        this.spawnRing(e.x, e.y, 90, '#ffb3db'); return true;

      // 8. THE PRISM SOVEREIGN (Mirror Arena)
      case 'ps_refract_beam':
        e.bossAttackLabel = 'Refracted Split Beam!';
        for (const off of [-0.35, 0, 0.35]) {
          const a = ang + off;
          this.beams.push({ x1: e.x, y1: e.y, x2: e.x + Math.cos(a) * 860, y2: e.y + Math.sin(a) * 860, color: '#73e2ff', accent: '#ffffff', width: 12, life: 0.28, maxLife: 0.28 });
          for (const pl of this.players) {
            if (!pl.alive) continue;
            const proj = (pl.x - e.x) * Math.cos(a) + (pl.y - e.y) * Math.sin(a);
            const perp = Math.abs(-(pl.x - e.x) * Math.sin(a) + (pl.y - e.y) * Math.cos(a));
            if (proj > 0 && proj < 860 && perp <= pl.radius + 9) this.damagePlayer(pl, e.damage, e.x, e.y, e);
          }
        }
        soundEngine.playZap(); return true;
      case 'ps_kaleido_lock':
        e.bossAttackLabel = 'Kaleidoscope Ring Lock!';
        fireRing(12 + extra * 3, 225, '#9cf2ff', 9, ang); fireRing(12 + extra * 3, 295, '#d8b4fe', 8, ang + 0.14);
        soundEngine.playUnlock(); return true;
      case 'ps_diamond_spear':
        e.bossAttackLabel = 'Diamond Spear Volley!';
        for (let k = -2 - extra; k <= 2 + extra; k++) this.spawnEnemyProjectile(e.x, e.y, ang + k * 0.15, 360 * pMult, e.damage, '#e0f2fe', 9);
        soundEngine.playShoot(true); return true;
      case 'ps_mirror_blink': {
        e.bossAttackLabel = 'Hall-of-Mirrors Blink!';
        const mp = this.clampToArena(this.arenaW - target.x, this.arenaH - target.y, e.radius);
        this.spawnRing(e.x, e.y, 110, '#73e2ff'); e.x = mp.x; e.y = mp.y; this.spawnRing(e.x, e.y, 110, '#c4b5fd');
        fireRing(8 + extra, 270, '#9cf2ff', 9, ang, 2); return true;
      }
      case 'ps_glass_rain':
        e.bossAttackLabel = 'Shatter Glass Rain!';
        for (let k = 0; k < 5 + extra * 2; k++) dropMortar(target.x + randRange(-220, 220), target.y + randRange(-180, 180), 74, 0.78 + k * 0.12, '#73e2ff');
        return true;

      // 9. THE OLD MECH (The Junkyard)
      case 'om_sawblade_toss':
        e.bossAttackLabel = 'Scrap Sawblade Toss!';
        for (let k = -1; k <= 1 + extra; k++) this.projectiles.push({ fromPlayer: false, ownerSlot: -1, x: e.x, y: e.y, vx: Math.cos(ang + k * 0.25) * 315, vy: Math.sin(ang + k * 0.25) * 315, radius: 13, damage: e.damage, life: 4.0, color: '#cbd5e1', accent: '#f59e0b', knockback: 0, bounces: 3, pierce: 0, aoeRadius: 0, chillDuration: 0, crit: false, hitIds: new Set(), isBossOrb: true });
        soundEngine.playShoot(true); return true;
      case 'om_piston_punch':
        e.bossAttackLabel = 'Hydraulic Piston Punch!';
        e.bossArmRecoil = 1.0;
        e.chargeDirX = Math.cos(ang); e.chargeDirY = Math.sin(ang); e.chargeWindup = 0.42; return true;
      case 'om_oil_ignite':
        e.bossAttackLabel = 'Oil Slick Ignition!';
        for (let k = 0; k < 4 + extra; k++) spawnPool(target.x + randRange(-180, 180), target.y + randRange(-140, 140), 66, '#f97316', 5.0, 0.65);
        return true;
      case 'om_magnet_sweep':
        e.bossAttackLabel = 'Magnet Pull Sweep!';
        for (const pl of this.players) {
          if (!pl.alive) continue;
          const d = Math.hypot(e.x - pl.x, e.y - pl.y) || 1;
          pl.vx += ((e.x - pl.x) / d) * 350; pl.vy += ((e.y - pl.y) / d) * 350;
        }
        shockHit(155, 0.9, '#f5be41'); return true;
      case 'om_steam_vent':
        e.bossAttackLabel = 'Overheat Steam Vent!';
        this.screenShake = Math.max(this.screenShake, 10);
        shockHit(235 + extra * 30, 1.0, '#94a3b8'); fireRing(10 + extra * 2, 235, '#ff8243', 10, ang); return true;

      // 10. BIG AL (The Gym)
      case 'ba_plate_frisbee':
        e.bossAttackLabel = 'Plate Frisbee Spin!';
        e.bossArmRecoil = 1.0;
        for (let k = -1; k <= 1 + extra; k++) this.projectiles.push({ fromPlayer: false, ownerSlot: -1, x: e.x, y: e.y, vx: Math.cos(ang + k * 0.24) * 340, vy: Math.sin(ang + k * 0.24) * 340, radius: 14, damage: e.damage + 2, life: 4.0, color: '#334155', accent: '#ef4444', knockback: 0, bounces: 3, pierce: 0, aoeRadius: 0, chillDuration: 0, crit: false, hitIds: new Set(), isBossOrb: true });
        soundEngine.playShoot(true); return true;
      case 'ba_shaker_spray':
        e.bossAttackLabel = 'Protein Shaker Spray!';
        for (let k = -4 - extra; k <= 4 + extra; k++) this.spawnEnemyProjectile(e.x, e.y, ang + k * 0.14, 290, e.damage, '#f8fafc', 10);
        soundEngine.playShoot(false); return true;
      case 'ba_chalk_blind':
        e.bossAttackLabel = 'Chalk Cloud Blind!';
        for (let k = 0; k < 4 + extra; k++) spawnPool(target.x + randRange(-170, 170), target.y + randRange(-130, 130), 76, 'rgba(241,245,249,0.72)', 4.8, 0.45);
        return true;
      case 'ba_drop_set':
        e.bossAttackLabel = 'Spotter Drop-Set!';
        for (let k = 0; k < 4 + extra * 2; k++) dropMortar(target.x + randRange(-200, 200), target.y + randRange(-160, 160), 86, 0.72 + k * 0.11, '#ef4444', 1.15);
        return true;
      case 'ba_max_rep_quake':
        e.bossAttackLabel = 'Max-Rep Flex Quake!';
        this.screenShake = Math.max(this.screenShake, 15);
        shockHit(290 + extra * 40, 1.2, '#fbbf24'); return true;

      // 11. CHRONO-RIND SOVEREIGN (Boss Rush W11 Finale)
      case 'cr_pendulum_sweep':
        e.bossAttackLabel = 'Pendulum Blade Sweep!';
        for (let k = -5 - extra; k <= 5 + extra; k++) this.spawnEnemyProjectile(e.x, e.y, ang + k * 0.12, 325, e.damage, '#ffd166', 11);
        soundEngine.playShoot(true); return true;
      case 'cr_rewind_snap':
        e.bossAttackLabel = 'Rewind Snapshot Return!';
        for (const pl of this.players) {
          if (pl.alive) this.chronoEchoes.push({ x: pl.x, y: pl.y, timer: 0.95, maxTimer: 0.95, radius: 118, damage: Math.round(e.damage * 1.1) });
        }
        soundEngine.playUnlock(); return true;
      case 'cr_sand_vortex':
        e.bossAttackLabel = 'Hourglass Sand Vortex!';
        for (let k = 0; k < 4 + extra; k++) { const a = (Math.PI * 2 * k) / (4 + extra); spawnPool(e.x + Math.cos(a) * 200, e.y + Math.sin(a) * 200, 74, '#d97706', 4.8, 0.6); }
        return true;
      case 'cr_freeze_pulse':
        e.bossAttackLabel = 'Stop-Watch Freeze Pulse!';
        shockHit(245 + extra * 35, 0.95, '#7dd3fc'); return true;
      case 'cr_grand_chime':
        e.bossAttackLabel = 'Grand Chime Supernova!';
        this.screenShake = Math.max(this.screenShake, 16);
        fireRing(16 + extra * 4, 285, '#ffd166', 10, ang); fireRing(12 + extra * 2, 225, '#e11d48', 11, ang + 0.18, 2);
        soundEngine.playUnlock(); return true;

      default:
        return false;
    }
  }

  // === DANGER 0–5 LIVE REALM HAZARDS ===
  private updateDangerHazards(dt: number) {
    const type = DANGER_MAP[this.danger].hazardType;
    this.dangerHazardSpawnTimer -= dt;
    const interval = type === 'dew' ? 6.2 : type === 'bramble' ? 5.2 : type === 'lava' ? 4.4 : type === 'tesla' ? 4.6 : type === 'frost' ? 5.0 : 4.8;
    if (this.dangerHazardSpawnTimer <= 0 && this.dangerHazards.length < 5) {
      this.dangerHazardSpawnTimer = interval;
      const hx = randRange(160, Math.max(200, this.arenaW - 160));
      const hy = randRange(160, Math.max(200, this.arenaH - 160));
      if (type === 'tesla') {
        const a = Math.random() * Math.PI * 2;
        this.dangerHazards.push({ kind: 'tesla', x: clamp(hx - Math.cos(a) * 140, 120, this.arenaW - 120), y: clamp(hy - Math.sin(a) * 140, 120, this.arenaH - 120), x2: clamp(hx + Math.cos(a) * 140, 120, this.arenaW - 120), y2: clamp(hy + Math.sin(a) * 140, 120, this.arenaH - 120), radius: 18, timer: 0, telegraph: 1.0, maxLife: 3.4, tickTimer: 0.25 });
      } else if (type === 'frost') {
        const dir = Math.random() < 0.5 ? 1 : -1;
        this.dangerHazards.push({ kind: 'frost', x: this.arenaW / 2, y: hy, radius: 110, timer: 0, telegraph: 0.9, maxLife: 3.8, tickTimer: 0.35, dirX: dir, dirY: 0 });
      } else {
        this.dangerHazards.push({ kind: type, x: hx, y: hy, radius: type === 'dew' ? 88 : type === 'void_rift' ? 115 : 82, timer: 0, telegraph: type === 'dew' || type === 'bramble' ? 0.5 : 1.05, maxLife: type === 'dew' ? 6.5 : 4.8, tickTimer: 0.45 });
      }
    }

    for (let i = this.dangerHazards.length - 1; i >= 0; i--) {
      const h = this.dangerHazards[i];
      h.timer += dt;
      if (h.timer >= h.maxLife) {
        if (h.kind === 'void_rift') {
          this.spawnRing(h.x, h.y, h.radius, '#c084fc');
          for (const pl of this.players) {
            if (pl.alive && Math.hypot(pl.x - h.x, pl.y - h.y) <= h.radius) this.damagePlayer(pl, Math.max(4, Math.round(4 + this.wave * 0.4)), h.x, h.y);
          }
        }
        this.dangerHazards.splice(i, 1);
        continue;
      }
      if (h.timer < h.telegraph) continue;
      h.tickTimer -= dt;
      for (const pl of this.players) {
        if (!pl.alive) continue;
        if (h.kind === 'dew' && Math.hypot(pl.x - h.x, pl.y - h.y) <= h.radius) {
          if (h.tickTimer <= 0) this.healPlayer(pl, 1, false);
        } else if (h.kind === 'bramble' && Math.hypot(pl.x - h.x, pl.y - h.y) <= h.radius) {
          pl.vx *= 0.88; pl.vy *= 0.88;
          if (h.tickTimer <= 0) this.damagePlayer(pl, 2, h.x, h.y);
        } else if (h.kind === 'lava' && Math.hypot(pl.x - h.x, pl.y - h.y) <= h.radius) {
          if (h.tickTimer <= 0) this.damagePlayer(pl, Math.max(2, Math.round(2 + this.wave * 0.25)), h.x, h.y);
        } else if (h.kind === 'frost' && Math.abs(pl.y - h.y) <= h.radius) {
          pl.vx += (h.dirX ?? 1) * 260 * dt;
        } else if (h.kind === 'void_rift') {
          const d = Math.hypot(h.x - pl.x, h.y - pl.y);
          if (d > 24 && d < h.radius * 1.45) {
            pl.vx += ((h.x - pl.x) / d) * 140 * dt;
            pl.vy += ((h.y - pl.y) / d) * 140 * dt;
          }
        } else if (h.kind === 'tesla' && h.x2 !== undefined && h.y2 !== undefined && h.tickTimer <= 0) {
          const vx = h.x2 - h.x, vy = h.y2 - h.y;
          const len2 = vx * vx + vy * vy || 1;
          const t = clamp(((pl.x - h.x) * vx + (pl.y - h.y) * vy) / len2, 0, 1);
          const dist = Math.hypot(pl.x - (h.x + vx * t), pl.y - (h.y + vy * t));
          if (dist <= pl.radius + 10) this.damagePlayer(pl, Math.max(3, Math.round(3 + this.wave * 0.3)), h.x, h.y);
        }
      }
      if (h.tickTimer <= 0) h.tickTimer = h.kind === 'dew' ? 0.9 : 0.55;
    }
  }

  private drawDangerHazards(ctx: CanvasRenderingContext2D) {
    for (const h of this.dangerHazards) {
      const active = h.timer >= h.telegraph;
      const alpha = h.timer > h.maxLife - 0.6 ? Math.max(0, (h.maxLife - h.timer) / 0.6) : 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      if (h.kind === 'dew') {
        ctx.fillStyle = 'rgba(124,232,91,0.20)'; ctx.strokeStyle = '#7ce85b'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (h.kind === 'bramble') {
        ctx.fillStyle = 'rgba(180,83,9,0.28)'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2;
        for (let k = 0; k < 8; k++) { const a = (Math.PI * 2 * k) / 8; ctx.beginPath(); ctx.moveTo(h.x + Math.cos(a) * (h.radius * 0.45), h.y + Math.sin(a) * (h.radius * 0.45)); ctx.lineTo(h.x + Math.cos(a) * (h.radius * 0.85), h.y + Math.sin(a) * (h.radius * 0.85)); ctx.stroke(); }
      } else if (h.kind === 'lava') {
        ctx.fillStyle = active ? 'rgba(249,115,22,0.42)' : 'rgba(251,146,60,0.14)'; ctx.strokeStyle = active ? '#fb923c' : '#fed7aa'; ctx.lineWidth = active ? 3 : 2;
        ctx.beginPath(); ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (h.kind === 'void_rift') {
        ctx.fillStyle = 'rgba(139,92,246,0.28)'; ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(h.x, h.y, h.radius * (active ? 0.95 + Math.sin(this.runTimeSec * 10) * 0.05 : 0.7), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (h.kind === 'frost') {
        ctx.fillStyle = active ? 'rgba(125,211,252,0.22)' : 'rgba(125,211,252,0.08)';
        ctx.fillRect(0, h.y - h.radius, this.arenaW, h.radius * 2);
        ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 2; ctx.setLineDash([12, 10]);
        ctx.beginPath(); ctx.moveTo(0, h.y - h.radius); ctx.lineTo(this.arenaW, h.y - h.radius); ctx.moveTo(0, h.y + h.radius); ctx.lineTo(this.arenaW, h.y + h.radius); ctx.stroke();
      } else if (h.kind === 'tesla' && h.x2 !== undefined && h.y2 !== undefined) {
        ctx.strokeStyle = active ? '#38bdf8' : 'rgba(56,189,248,0.35)'; ctx.lineWidth = active ? 5 : 2;
        ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(h.x2, h.y2); ctx.stroke();
        ctx.fillStyle = '#0ea5e9'; ctx.beginPath(); ctx.arc(h.x, h.y, 11, 0, Math.PI * 2); ctx.arc(h.x2, h.y2, 11, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawDangerBiomeScenery(ctx: CanvasRenderingContext2D, d: DangerLevel) {
    ctx.save();
    for (let i = 0; i < 14; i++) {
      const px = 110 + ((i * 239) % Math.max(200, this.arenaW - 220));
      const py = 110 + ((i * 173) % Math.max(200, this.arenaH - 220));
      if (d === 0) {
        // Sunlit Meadow: white daisies & bright clover tufts
        ctx.fillStyle = 'rgba(254,249,195,0.45)'; ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(250,204,21,0.55)'; ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI * 2); ctx.fill();
      } else if (d === 1) {
        // Amber Bramblewood: fallen golden leaves & thorny twigs
        ctx.fillStyle = i % 2 === 0 ? 'rgba(245,158,11,0.32)' : 'rgba(217,119,6,0.28)';
        ctx.beginPath(); ctx.ellipse(px, py, 9, 4.5, i * 0.7, 0, Math.PI * 2); ctx.fill();
      } else if (d === 2) {
        // Cinder Bog: glowing sulfur cracks & ember flecks
        ctx.strokeStyle = 'rgba(251,146,60,0.26)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(px - 18, py); ctx.lineTo(px, py + 7); ctx.lineTo(px + 20, py - 5); ctx.stroke();
      } else if (d === 3) {
        // Volt Foundry: steel floor rivets & copper seams
        ctx.fillStyle = 'rgba(148,163,184,0.24)'; ctx.fillRect(px - 22, py - 14, 44, 28);
        ctx.fillStyle = 'rgba(56,189,248,0.35)'; ctx.beginPath(); ctx.arc(px - 16, py - 8, 2.2, 0, Math.PI * 2); ctx.arc(px + 16, py + 8, 2.2, 0, Math.PI * 2); ctx.fill();
      } else if (d === 4) {
        // Glacier Spire: crystalline ice shards & frosted patches
        ctx.fillStyle = 'rgba(186,230,253,0.22)';
        ctx.beginPath(); ctx.moveTo(px, py - 14); ctx.lineTo(px + 11, py + 2); ctx.lineTo(px, py + 12); ctx.lineTo(px - 11, py + 2); ctx.closePath(); ctx.fill();
      } else {
        // Eclipse Sanctum: gilded void star runes
        ctx.strokeStyle = 'rgba(192,132,252,0.24)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(px, py, 16, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(253,224,71,0.22)'; ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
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
          const owner = pr.ownerSlot >= 0 ? this.players[pr.ownerSlot] : null;
          // Support effects for all lobbed Brewster potions (tag: 'support')
          if (pr.weaponId === 'healing_potion' && owner) {
            soundEngine.playPotionSplash('heal');
            for (const ally of this.players) {
              if (!ally.alive) continue;
              if (this.lobby.mode === 'vs' && ally.vsTeam !== owner.vsTeam) continue;
              if (Math.hypot(ally.x - pr.targetX, ally.y - pr.targetY) <= pr.aoeRadius + ally.radius) {
                const heal4 = Math.max(1, Math.round(ally.stats.maxHp * 0.04));
                this.healPlayer(ally, heal4, true);
              }
            }
          } else if (pr.weaponId === 'acid_flask' && owner) {
            soundEngine.playPotionSplash('acid');
            for (const ally of this.players) {
              if (!ally.alive) continue;
              if (this.lobby.mode === 'vs' && ally.vsTeam !== owner.vsTeam) continue;
              if (Math.hypot(ally.x - pr.targetX, ally.y - pr.targetY) <= pr.aoeRadius + ally.radius + 18) {
                const cleansed = (ally.burnTimer ?? 0) > 0 || (ally.fueledTimer ?? 0) > 0;
                ally.burnTimer = 0;
                ally.burnIsDouble = false;
                ally.fueledTimer = 0;
                ally.dashSurgeTimer = Math.max(ally.dashSurgeTimer, 1.8);
                this.spawnText(ally.x, ally.y - ally.radius - 10, cleansed ? 'CLEANSED +SPD!' : '+40% SPD!', '#a3e635', 11);
              }
            }
          } else if (pr.weaponId === 'volatile_brew' && owner) {
            soundEngine.playPotionSplash('volatile');
            for (const ally of this.players) {
              if (!ally.alive) continue;
              if (this.lobby.mode === 'vs' && ally.vsTeam !== owner.vsTeam) continue;
              if (Math.hypot(ally.x - pr.targetX, ally.y - pr.targetY) <= pr.aoeRadius + ally.radius + 22) {
                const cleansed = (ally.frozenTimer ?? 0) > 0 || (ally.confusedTimer ?? 0) > 0;
                ally.frozenTimer = 0;
                ally.confusedTimer = 0;
                ally.dashSurgeTimer = Math.max(ally.dashSurgeTimer, 2.4);
                this.spawnText(ally.x, ally.y - ally.radius - 10, cleansed ? 'HASTE + CLEANSE!' : 'HASTE +40%!', '#fbbf24', 11);
              }
            }
          } else {
            soundEngine.playShoot(true);
          }

          if (this.lobby.mode === 'vs' && owner) {
            // VS Mode: lobbed potions damage rival players & rival Phantasm clones!
            if (pr.weaponId === 'volatile_brew' && pr.brewMode === 1) {
              let cx = pr.targetX;
              let cy = pr.targetY;
              const zapped = new Set<number>();
              for (let arc = 0; arc < 3; arc++) {
                let bestOpp: PlayerState | null = null;
                let bd2 = 260 * 260;
                for (const opp of this.players) {
                  if (!opp.alive || opp.vsTeam === owner.vsTeam || zapped.has(opp.slot)) continue;
                  const d2 = distSq(cx, cy, opp.x, opp.y);
                  if (d2 < bd2) {
                    bd2 = d2;
                    bestOpp = opp;
                  }
                }
                if (!bestOpp) break;
                zapped.add(bestOpp.slot);
                this.beams.push({ x1: cx, y1: cy, x2: bestOpp.x, y2: bestOpp.y, color: '#38bdf8', accent: '#fde047', width: 4, life: 0.18, maxLife: 0.18 });
                this.damageOpponentPlayer(owner, bestOpp, Math.round(pr.damage * 0.8), cx, cy, owner.stats.confusion);
                cx = bestOpp.x;
                cy = bestOpp.y;
              }
            }
            for (const opp of this.players) {
              if (!opp.alive || opp.vsTeam === owner.vsTeam) continue;
              if (Math.hypot(opp.x - pr.targetX, opp.y - pr.targetY) <= pr.aoeRadius + opp.radius) {
                this.damageOpponentPlayer(owner, opp, pr.damage, pr.targetX, pr.targetY, owner.stats.confusion);
                if (pr.burnDuration && pr.burnDps) {
                  this.applyBurnToPlayer(opp, pr.burnDuration, pr.burnDps, owner.slot, 0);
                }
                if (pr.weaponId === 'volatile_brew' && pr.brewMode === 2) {
                  opp.confusedTimer = Math.max(opp.confusedTimer ?? 0, 2.4);
                  opp.confuseStepTimer = 0;
                  this.spawnText(opp.x, opp.y - opp.radius - 12, 'CONFUSED?', '#c084fc', 13);
                }
              }
            }
            for (let ii = this.illusions.length - 1; ii >= 0; ii--) {
              const il = this.illusions[ii];
              const ilTeam = il.vsTeam ?? this.players[il.ownerSlot]?.vsTeam ?? -1;
              if (ilTeam === owner.vsTeam) continue;
              if (Math.hypot(il.x - pr.targetX, il.y - pr.targetY) <= pr.aoeRadius + il.radius) {
                il.hp -= Math.max(4, pr.damage);
                this.spawnRing(il.x, il.y, 26, '#9cf2ff');
                if (il.hp <= 0) this.illusions.splice(ii, 1);
              }
            }
          } else {
            // Volatile Brew cycles: 0=Blast+Burn, 1=Chain Spark, 2=Confuse Fog
            if (pr.weaponId === 'volatile_brew' && pr.brewMode === 1 && this.enemies.length > 0) {
              let first = this.enemies[0];
              let bestD2 = Infinity;
              for (const e of this.enemies) {
                if (e.hp <= 0) continue;
                const d2 = distSq(pr.targetX, pr.targetY, e.x, e.y);
                if (d2 < bestD2) { bestD2 = d2; first = e; }
              }
              this.fireChainLightning(pr.targetX, pr.targetY, first, Math.round(pr.damage * 0.8), 4, pr.ownerSlot === -1 ? 0 : pr.ownerSlot, '#38bdf8', '#fde047');
            }
            for (const e of [...this.enemies]) {
              if (e.hp <= 0) continue;
              if (Math.hypot(e.x - pr.targetX, e.y - pr.targetY) <= pr.aoeRadius + e.radius) {
                if (pr.weaponId === 'acid_flask') e.armorShred = Math.min(0.45, (e.armorShred ?? 0) + 0.1);
                this.damageEnemy(e, pr.damage, pr.crit, Math.atan2(e.y - pr.targetY, e.x - pr.targetX), pr.knockback, pr.ownerSlot === -1 ? 0 : pr.ownerSlot, 0, false);
                if (pr.burnDuration && pr.burnDps) {
                  this.applyBurnToEnemy(e, pr.burnDuration, pr.burnDps, pr.ownerSlot, 0);
                }
                if (pr.weaponId === 'volatile_brew' && pr.brewMode === 2 && e.kind !== 'boss') {
                  e.confusedTimer = Math.max(e.confusedTimer ?? 0, 3.0);
                  this.spawnText(e.x, e.y - e.radius - 10, '?', '#c084fc', 14);
                }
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
          } else if (pr.weaponId === 'acid_flask') {
            const poolLife = 2.4 + (pr.weaponTier ?? 1) * 0.65;
            this.pools.push({
              fromPlayer: true,
              ownerSlot: pr.ownerSlot,
              x: pr.targetX,
              y: pr.targetY,
              radius: pr.aoeRadius * 0.95,
              dps: Math.max(6, Math.round(pr.damage * 0.85)),
              life: poolLife,
              maxLife: poolLife,
              tickTimer: 0.2,
              color: '#84cc16',
              isAcidPool: true,
            });
          } else if (pr.weaponId === 'grand_pipe_organ' && owner) {
            soundEngine.playSignatureAbility('symphony');
            for (const ally of this.players) {
              if (!ally.alive) continue;
              if (this.lobby.mode === 'vs' && ally.vsTeam !== owner.vsTeam) continue;
              if (Math.hypot(ally.x - pr.targetX, ally.y - pr.targetY) <= pr.aoeRadius + ally.radius + 32) {
                this.healPlayer(ally, Math.max(2, Math.round(ally.stats.maxHp * 0.03)), true);
              }
            }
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
          if (pr.weaponId === 'volleyball') {
            // Blobit Volleyball homes directly toward the nearest enemy on wall bounce!
            let nextV: { x: number; y: number } | null = null;
            let bestV = 520 * 520;
            if (this.lobby.mode === 'vs' && pr.ownerSlot !== -1) {
              const owner = this.players[pr.ownerSlot];
              for (const opp of this.players) {
                if (!opp.alive || opp.vsTeam === owner.vsTeam) continue;
                const d2 = distSq(pr.x, pr.y, opp.x, opp.y);
                if (d2 < bestV) { bestV = d2; nextV = opp; }
              }
            } else {
              for (const other of this.enemies) {
                if (other.hp <= 0) continue;
                const d2 = distSq(pr.x, pr.y, other.x, other.y);
                if (d2 < bestV) { bestV = d2; nextV = other; }
              }
            }
            if (nextV) {
              const spd = Math.hypot(pr.vx, pr.vy);
              const na = Math.atan2(nextV.y - pr.y, nextV.x - pr.x);
              pr.vx = Math.cos(na) * spd;
              pr.vy = Math.sin(na) * spd;
            } else {
              pr.vx = -pr.vx;
              pr.vy = -pr.vy;
            }
          } else if (this.arenaCircular) {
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
        if (this.lobby.mode === 'vs' && pr.ownerSlot !== -1) {
          const owner = this.players[pr.ownerSlot];
          if (owner) {
            for (const opp of this.players) {
              if (!opp.alive || opp.vsTeam === owner.vsTeam) continue;
              if (pr.hitPlayerSlots?.has(opp.slot)) continue;
              if (distSq(pr.x, pr.y, opp.x, opp.y) <= (pr.radius + opp.radius * 0.78) ** 2) {
                if (!pr.hitPlayerSlots) pr.hitPlayerSlots = new Set();
                pr.hitPlayerSlots.add(opp.slot);
                if (pr.isFuelPour) {
                  this.applyFuelToPlayer(opp, 7.0, owner.slot);
                } else {
                  if (pr.damage > 0) this.damageOpponentPlayer(owner, opp, pr.damage, pr.x, pr.y, owner.stats.confusion);
                  if (pr.burnDuration && pr.burnDps) this.applyBurnToPlayer(opp, pr.burnDuration, pr.burnDps, owner.slot, 0);
                  this.applyRealmProjectileStatusVs(pr, opp, owner);
                }
                if (pr.aoeRadius > 0) this.spawnRing(pr.x, pr.y, pr.aoeRadius, pr.accent);
                // Frost Vial Support: shatter grants nearby allies a Cryo Barrier shield!
                if (pr.weaponId === 'frost_vial') {
                  const shieldAmt = 8 + (pr.weaponTier ?? 1) * 3;
                  for (const ally of this.players) {
                    if (!ally.alive || ally.vsTeam !== owner.vsTeam) continue;
                    if (Math.hypot(ally.x - pr.x, ally.y - pr.y) <= 165 + ally.radius || ally.slot === owner.slot) {
                      const cap = Math.round(ally.stats.maxHp * 0.25);
                      if (ally.shieldHp < cap) {
                        ally.shieldHp = Math.min(cap, ally.shieldHp + shieldAmt);
                        this.spawnText(ally.x, ally.y - ally.radius - 10, `+${shieldAmt} SHIELD`, '#67e8f9', 10);
                      }
                    }
                  }
                } else if (pr.weaponId === 'tesla_violin') {
                  const sAmt = 5 + (pr.weaponTier ?? 1) * 2;
                  for (const ally of this.players) {
                    if (!ally.alive || ally.vsTeam !== owner.vsTeam) continue;
                    if (Math.hypot(ally.x - owner.x, ally.y - owner.y) <= 175) {
                      ally.shieldHp = Math.min(Math.round(ally.stats.maxHp * 0.25), ally.shieldHp + sAmt);
                    }
                  }
                }
                if (pr.pierce > 0) pr.pierce -= 1;
                else if (pr.bounces > 0) {
                  pr.bounces -= 1;
                  let nextX: number | null = null;
                  let nextY: number | null = null;
                  let best = 260 * 260;
                  for (const other of this.players) {
                    if (!other.alive || other.vsTeam === owner.vsTeam || pr.hitPlayerSlots?.has(other.slot)) continue;
                    const d2 = distSq(pr.x, pr.y, other.x, other.y);
                    if (d2 < best) { best = d2; nextX = other.x; nextY = other.y; }
                  }
                  if (nextX !== null && nextY !== null) {
                    const spd = Math.hypot(pr.vx, pr.vy);
                    const na = Math.atan2(nextY - pr.y, nextX - pr.x);
                    pr.vx = Math.cos(na) * spd;
                    pr.vy = Math.sin(na) * spd;
                  } else {
                    pr.vx = -pr.vx;
                    pr.vy = -pr.vy;
                  }
                } else {
                  destroyed = true;
                  break;
                }
              }
            }
            // VS Mode: projectiles also damage & pop rival Phantasm clones!
            if (!destroyed) {
              for (let ii = this.illusions.length - 1; ii >= 0; ii--) {
                const il = this.illusions[ii];
                const ilTeam = il.vsTeam ?? this.players[il.ownerSlot]?.vsTeam ?? -1;
                if (ilTeam === owner.vsTeam) continue;
                if (distSq(pr.x, pr.y, il.x, il.y) <= (pr.radius + il.radius) ** 2) {
                  il.hp -= Math.max(4, pr.damage);
                  this.spawnRing(il.x, il.y, 26, '#9cf2ff');
                  if (il.hp <= 0) this.illusions.splice(ii, 1);
                  if (pr.pierce > 0) pr.pierce -= 1;
                  else { destroyed = true; break; }
                }
              }
            }
          }
          if (destroyed) this.projectiles.splice(i, 1);
          continue;
        }
        for (const e of this.enemies) {
          if (pr.hitIds.has(e.id) || e.hp <= 0) continue;
          if (distSq(pr.x, pr.y, e.x, e.y) <= (pr.radius + e.radius) ** 2) {
            pr.hitIds.add(e.id);
            const hitAngle = Math.atan2(pr.vy, pr.vx);
            if (pr.isFuelPour) {
              this.applyFuelToEnemy(e, 7.5, pr.ownerSlot);
            } else {
              if (pr.damage > 0) {
                this.damageEnemy(e, pr.damage, pr.crit, hitAngle, pr.knockback, pr.ownerSlot === -1 ? 0 : pr.ownerSlot, pr.chillDuration, Boolean(pr.fromEngineering));
              }
              if (pr.burnDuration && pr.burnDps) {
                this.applyBurnToEnemy(e, pr.burnDuration, pr.burnDps, pr.ownerSlot, 0);
              }
              this.applyRealmProjectileStatusEnemy(pr, e);
            }
            if (pr.chainArcs && pr.chainArcs > 0 && pr.ownerSlot !== -1) {
              this.fireChainLightning(e.x, e.y, e, Math.round(pr.damage * 0.55), pr.chainArcs, pr.ownerSlot, '#c385ff', '#73e2ff');
            }
            if (pr.aoeRadius > 0) {
              this.spawnRing(pr.x, pr.y, pr.aoeRadius, pr.accent);
              for (const other of this.enemies) {
                if (other.id !== e.id && Math.hypot(other.x - pr.x, other.y - pr.y) <= pr.aoeRadius + other.radius) {
                  if (pr.isFuelPour) {
                    this.applyFuelToEnemy(other, 6.0, pr.ownerSlot);
                  } else {
                    if (pr.damage > 0) {
                      this.damageEnemy(other, Math.round(pr.damage * 0.55), false, Math.atan2(other.y - pr.y, other.x - pr.x), pr.knockback * 0.5, pr.ownerSlot === -1 ? 0 : pr.ownerSlot, pr.chillDuration, Boolean(pr.fromEngineering));
                    }
                    if (pr.burnDuration && pr.burnDps) {
                      this.applyBurnToEnemy(other, pr.burnDuration, pr.burnDps, pr.ownerSlot, 0);
                    }
                  }
                }
              }
            }

            if (pr.weaponId === 'frost_vial' && pr.ownerSlot >= 0) {
              const shieldAmt = 8 + (pr.weaponTier ?? 1) * 3;
              for (const ally of this.players) {
                if (!ally.alive) continue;
                if (Math.hypot(ally.x - pr.x, ally.y - pr.y) <= 165 + ally.radius || ally.slot === pr.ownerSlot) {
                  const cap = Math.round(ally.stats.maxHp * 0.25);
                  if (ally.shieldHp < cap) {
                    ally.shieldHp = Math.min(cap, ally.shieldHp + shieldAmt);
                    this.spawnText(ally.x, ally.y - ally.radius - 10, `+${shieldAmt} SHIELD`, '#67e8f9', 10);
                  }
                }
              }
            } else if (pr.weaponId === 'tesla_violin' && pr.ownerSlot >= 0) {
              const owner = this.players[pr.ownerSlot];
              if (owner) {
                const sAmt = 5 + (pr.weaponTier ?? 1) * 2;
                for (const ally of this.players) {
                  if (ally.alive && Math.hypot(ally.x - owner.x, ally.y - owner.y) <= 175) {
                    ally.shieldHp = Math.min(Math.round(ally.stats.maxHp * 0.25), ally.shieldHp + sAmt);
                  }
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

    // Big Al's Protein Flex Shield defensive stance reduces incoming damage by 55%
    if (e.kind === 'boss' && (e.bossShieldTimer ?? 0) > 0) {
      dmg = Math.max(1, Math.round(dmg * 0.45));
    }
    // Acid Flask armor shred amplifies incoming damage!
    if ((e.armorShred ?? 0) > 0) {
      dmg = Math.round(dmg * (1 + (e.armorShred ?? 0)));
    }
    // Cinder-Smith Slagged molten vulnerability (+25% + Temper scaling)!
    if ((e.slaggedTimer ?? 0) > 0) {
      const slagOwner = e.slaggedOwnerSlot !== undefined && e.slaggedOwnerSlot !== -1 ? this.players[e.slaggedOwnerSlot] : null;
      const slagMult = 1.25 + (slagOwner?.stats.temper ?? 0) * 0.0035;
      dmg = Math.round(dmg * slagMult);
    }
    // Soul-Bound enemies take +28% bonus damage from Necromancer summons!
    if ((e.soulBoundTimer ?? 0) > 0 && fromEngineering) {
      dmg = Math.round(dmg * 1.28);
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

    // TRICKSTER CONFUSION STAT: chance to make enemies wander in random directions!
    if (owner && owner.stats.confusion > 0 && e.kind !== 'boss' && Math.random() * 100 < owner.stats.confusion) {
      e.confusedTimer = Math.max(e.confusedTimer ?? 0, 2.8);
      e.confuseStepTimer = 0;
      this.spawnText(e.x, e.y - e.radius - 12, '?', '#f472b6', 14);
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
    if (e.burnTimer > 0) this.save.burningKills += 1;
    if (fromEngineering) this.save.engineeringKills += 1;
    // NECROMANCER PRIVATE SOULS CURRENCY:
    // Base 1 Soul (3 elite, 10 boss), 2x if withered by Skull of the Undead, +1 bonus if Soul-Bound!
    if (owner && ownerDef?.isNecromancer) {
      const baseSouls = e.kind === 'boss' ? 10 : e.kind === 'elite' ? 3 : 1;
      const fromSkull = (e.witherTimer ?? 0) > 0 || (e.witherAmount ?? 0) > 0.15;
      const skullMult = fromSkull ? 2 : 1;
      const sbBonus = (e.soulBoundTimer ?? 0) > 0 ? 1 : 0;
      this.addNecroSouls(owner, baseSouls * skullMult + sbBonus, e.x, e.y, fromSkull ? '2x SKULL' : sbBonus ? '+SB' : undefined);
    }
    // Soul-Bound Censer of Echoes death burst!
    if ((e.soulBoundTimer ?? 0) > 0) {
      const sbSlot: PlayerSlotIndex = e.soulBoundOwnerSlot !== undefined && e.soulBoundOwnerSlot !== -1 ? e.soulBoundOwnerSlot : ownerSlot;
      const sbOwner = this.players[sbSlot];
      const censer = sbOwner?.itemCounts['censer_of_echoes'] ?? 0;
      if (censer > 0) {
        const echoR = 88 + censer * 24;
        const echoDmg = Math.max(10, Math.round(14 * censer + this.wave * 2.5));
        this.spawnRing(e.x, e.y, echoR, '#3ee89b');
        for (const other of this.enemies) {
          if (other.id !== e.id && other.hp > 0 && Math.hypot(other.x - e.x, other.y - e.y) <= echoR + other.radius) {
            other.hp -= echoDmg;
            this.applySoulBoundToEnemy(other, 4.0, sbSlot);
          }
        }
      }
    }
    // Cursed death burst: launches a ghostly homing soul-bolt at the nearest living foe!
    if ((e.cursedTimer ?? 0) > 0) {
      const cSlot: PlayerSlotIndex = e.cursedOwnerSlot !== undefined && e.cursedOwnerSlot !== -1 ? e.cursedOwnerSlot : ownerSlot;
      const cOwner = this.players[cSlot];
      const nextTarget = this.enemies.find((ot) => ot.id !== e.id && ot.hp > 0);
      if (nextTarget) {
        const ang = Math.atan2(nextTarget.y - e.y, nextTarget.x - e.x);
        this.projectiles.push({
          fromPlayer: true, ownerSlot: cSlot, fromEngineering: true,
          x: e.x, y: e.y, vx: Math.cos(ang) * 420, vy: Math.sin(ang) * 420,
          radius: 8, damage: Math.max(8, Math.round(10 + (cOwner?.stats.soulbound ?? 0) * 0.6 + this.wave * 2)),
          life: 1.5, color: '#3ee89b', accent: '#9cf6d9', knockback: 45, bounces: 0, pierce: 0,
          aoeRadius: 0, chillDuration: 0, homing: true, crit: false, hitIds: new Set(), weaponId: 'skull_of_the_undead',
        });
      }
    }
    // Spores death spread: puffs spores to nearby enemies!
    if ((e.sporedTimer ?? 0) > 0) {
      const sSlot: PlayerSlotIndex = e.sporedOwnerSlot !== undefined && e.sporedOwnerSlot !== -1 ? e.sporedOwnerSlot : ownerSlot;
      const sOwner = this.players[sSlot];
      const spreadR = 115 + (sOwner?.stats.mycelium ?? 0) * 0.8;
      this.spawnRing(e.x, e.y, spreadR, '#2dd4bf');
      for (const other of this.enemies) {
        if (other.id !== e.id && other.hp > 0 && Math.hypot(other.x - e.x, other.y - e.y) <= spreadR + other.radius) {
          this.applySporedToEnemy(other, 4.5, sSlot);
        }
      }
    }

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

    // Splitter Pane shatters into 3 glass Mini Shards!
    if (e.kind === 'splitter_pane') {
      for (let k = 0; k < 3; k++) {
        const a = (Math.PI * 2 * k) / 3 + Math.random() * 0.4;
        const p = this.clampToArena(e.x + Math.cos(a) * 22, e.y + Math.sin(a) * 22, 11);
        this.spawnEnemy('mini_shard', p.x, p.y);
      }
    }

    // Battery Bomb discharges sparks on death!
    if (e.kind === 'battery_bomb') {
      this.spawnRing(e.x, e.y, 64, '#ffe066');
      for (let k = 0; k < 4; k++) {
        this.spawnEnemyProjectile(e.x, e.y, (Math.PI * 2 * k) / 4, 210, Math.max(2, Math.round(e.damage * 0.6)), '#ffe066', 6);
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
    if (!p.alive || p.invulnTimer > 0 || (p.skyFlightTimer ?? 0) > 0) return;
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

    // PHANTASM: spawns 6 illusory clones sprinting outward for 5s (enemies attack them!)
    if (def.illusionBurst) {
      this.spawnRing(p.x, p.y, 70, '#9cf2ff');
      for (let k = 0; k < 6; k++) {
        const ang = (Math.PI * 2 * k) / 6 + randRange(-0.28, 0.28);
        const spd = randRange(185, 255);
        this.illusions.push({
          ownerSlot: p.slot,
          vsTeam: p.vsTeam,
          x: p.x,
          y: p.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          radius: p.radius,
          hp: Math.max(12, Math.round(p.stats.maxHp * 0.9)),
          life: 5.0,
          maxLife: 5.0,
          walkAnim: Math.random() * 4,
          facing: Math.cos(ang) >= 0 ? 1 : -1,
        });
      }
      this.spawnText(p.x, p.y - 34, '6 ILLUSIONS!', '#9cf2ff', 12);
    }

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
          const alivePlayers = this.players.filter((pl) => pl.alive);
          const receivers = alivePlayers.length > 0 ? alivePlayers : [nearest];
          let val = pk.value;
          if (this.lobby.mode === 'standard') {
            if (this.danger === 0) val = Math.max(val + 1, Math.round(val * 1.15)); // Sunlit Meadow: +15% Seeds
            else if (this.danger === 5) val = Math.max(val + 1, Math.round(val * 1.25)); // Eclipse Sanctum: +25% Seeds
          }
          if (nearest.bagSeeds > 0) {
            nearest.bagSeeds -= 1;
            val += 1;
          }
          this.save.totalSeeds += val;
          // Even split across all alive players (remainder rotates so zero seeds are lost!)
          const n = receivers.length;
          const baseShare = Math.floor(val / n);
          const rem = val % n;
          const rawXp = Math.max(1, Math.round(pk.value * 0.95));
          const xpBase = Math.floor(rawXp / n);
          const xpRem = rawXp % n;
          for (let ri = 0; ri < n; ri++) {
            const idx = (this.seedSplitCursor + ri) % n;
            const rp = receivers[idx];
            const seedShare = baseShare + (ri < rem ? 1 : 0);
            const xpShare = xpBase + (ri < xpRem ? 1 : 0);
            if (seedShare > 0) rp.seeds += seedShare;
            if (xpShare > 0) this.grantPlayerXp(rp, xpShare);
          }
          this.seedSplitCursor = (this.seedSplitCursor + rem) % n;
        } else if (pk.kind === 'berry') {
          soundEngine.playHeal();
          const heal = Math.max(2, Math.round(pk.value * (1 + nearest.stats.healingBonusPct / 100)));
          this.healPlayer(nearest, heal, true);
        } else if (pk.kind === 'crate') {
          soundEngine.playHeal();
          nearest.seeds += pk.value;
          this.save.totalSeeds += pk.value;
          this.spawnText(nearest.x, nearest.y - 28, `+${pk.value} CRATE`, '#f5be41', 14);
        }
        this.pickups.splice(i, 1);
      }
    }
  }

  private grantPlayerXp(p: PlayerState, amount: number) {
    p.xp += amount;
    while (p.xp >= p.xpToNext) {
      p.xp -= p.xpToNext;
      p.level += 1;
      if (p.level > this.save.bestLevel) this.save.bestLevel = p.level;
      p.xpToNext = getXpForLevel(p.level, 1);
      p.pendingLevelUps += 1;
      soundEngine.playLevelUp();
      this.spawnText(p.x, p.y - 36 * p.bodyScale, `LVL ${p.level}!`, '#ffe066', 15);
      if (this.players.length > 1) {
        this.showToast(`P${p.slot + 1} reached Level ${p.level}!`);
      } else {
        this.showToast(`Level ${p.level}!`);
      }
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

    // Split leftover floor seeds evenly into each alive player's personal bagSeeds!
    const aliveEnd = this.players.filter((pl) => pl.alive);
    const bagReceivers = aliveEnd.length > 0 ? aliveEnd : this.players;
    for (const pk of this.pickups) {
      if (pk.kind === 'seed' && bagReceivers.length > 0) {
        const share = Math.max(1, Math.floor(pk.value / bagReceivers.length));
        for (const bp of bagReceivers) bp.bagSeeds += share;
      }
    }

    for (const p of this.players) {
      const def = CHARACTER_MAP[p.characterId];
      if (p.alive && p.hp / Math.max(1, p.stats.maxHp) <= 0.15) this.save.survivedLowHpWave = true;
      let pHarvest = Math.max(0, Math.round(p.stats.harvest * 0.45));
      const growth = def.doubleHarvestGrowth ? 2 : 1;
      p.levelUpBonus.harvest = (p.levelUpBonus.harvest ?? 0) + growth;

      // Magnet Spire bonus seed generation goes to its owner
      const spires = p.structureCounts['magnet_spire'] ?? 0;
      if (spires > 0) pHarvest += spires * 8;

      // Seed Vault interest calculated strictly on that player's own bank
      const vaultStacks = p.itemCounts['seed_vault'] ?? 0;
      if (vaultStacks > 0) {
        const interest = Math.min(150 * vaultStacks, Math.round(p.seeds * 0.15 * vaultStacks));
        if (interest > 0) {
          p.seeds += interest;
          this.save.totalSeeds += interest;
        }
      }

      if (pHarvest > 0) {
        p.seeds += pHarvest;
        this.save.totalSeeds += pHarvest;
        this.grantPlayerXp(p, Math.round(pHarvest * 0.6));
      }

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

    const activeMaxWaves = this.getActiveMaxWaves();
    const wonRun = !this.isEndless && this.wave >= activeMaxWaves;
    const isStandardMode = this.lobby.mode === 'standard';
    if (wonRun) {
      const charIds = this.players.map((p) => p.characterId);
      if (this.lobby.mode === 'blob_madness') {
        this.save.blobMadnessCleared = true;
        recordWinBadgeForPlayers(this.save, charIds, 'blob_madness');
      } else if (this.lobby.mode === 'mirror_arena') {
        this.save.mirrorArenaCleared = true;
        recordWinBadgeForPlayers(this.save, charIds, 'mirror_arena');
      } else if (this.lobby.mode === 'junkyard') {
        this.save.junkyardCleared = true;
        recordWinBadgeForPlayers(this.save, charIds, 'junkyard');
      } else if (this.lobby.mode === 'gym') {
        this.save.gymCleared = true;
        recordWinBadgeForPlayers(this.save, charIds, 'gym');
      } else if (this.lobby.mode === 'graveyard') {
        this.save.graveyardCleared = true;
        recordWinBadgeForPlayers(this.save, charIds, 'graveyard');
      } else if (this.lobby.mode === 'boss_rush') {
        this.save.bossRushCleared = true;
        recordWinBadgeForPlayers(this.save, charIds, 'boss_rush');
      }
      if (isStandardMode) {
        this.save.totalWins += 1;
        recordWinBadgeForPlayers(this.save, charIds, `d${this.danger}` as 'd0' | 'd1' | 'd2' | 'd3' | 'd4' | 'd5');
        for (const p of this.players) {
          const prevD = this.save.bestDangerByChar[p.characterId];
          if (prevD === undefined || this.danger > prevD) {
            this.save.bestDangerByChar[p.characterId] = this.danger;
          }
        }
      }
      this.save.savedRun = null;
    } else if (this.lobby.mode === 'boss_rush' && this.wave <= 10) {
      // Boss Rush wave bounties: W1=500, W2=600, W3=700 ... W10=1400 Seeds per player!
      const bounty = getBossRushReward(this.wave);
      for (const p of this.players) {
        p.seeds += bounty;
      }
      this.seeds += bounty;
      this.showToast(`BOSS CLEARED! +${bounty} Seeds each`);
    }
    // Bonus rounds, Boss Rush & VS NEVER grant Danger level progression!
    this.checkUnlocks(this.wave, isStandardMode && wonRun);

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
    this.save.savedRun = null;
    this.checkUnlocks(Math.max(0, this.wave - 1), false);
    this.emitSnapshot();
  }

  private checkUnlocks(clearedWave: number, wonRun: boolean) {
    const canAdvanceDanger = this.lobby.mode === 'standard' && wonRun;
    const events = evaluateNewUnlocks(this.save, { clearedWave, danger: this.danger, wonRun: canAdvanceDanger });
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

    const baseFitScale = Math.min((this.viewW - 20) / this.arenaW, (this.viewH - 20) / this.arenaH);
    let scale = baseFitScale;
    let offsetX = (this.viewW - this.arenaW * scale) / 2;
    let offsetY = (this.viewH - this.arenaH * scale) / 2;

    // Dynamic camera follow & zoom on the massive VS Colosseum so fighters stay crisp!
    if (this.lobby.mode === 'vs' && this.phase !== 'TITLE') {
      const alive = this.players.filter((p) => p.alive);
      if (alive.length > 0) {
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        let sumX = 0, sumY = 0;
        for (const pl of alive) {
          sumX += pl.x;
          sumY += pl.y;
          if (pl.x < minX) minX = pl.x;
          if (pl.x > maxX) maxX = pl.x;
          if (pl.y < minY) minY = pl.y;
          if (pl.y > maxY) maxY = pl.y;
        }
        const targetX = sumX / alive.length;
        const targetY = sumY / alive.length;
        const spreadX = Math.max(680, maxX - minX + 460);
        const spreadY = Math.max(480, maxY - minY + 360);
        const desiredZoom = clamp(Math.min(this.viewW / spreadX, this.viewH / spreadY), baseFitScale, 0.92);
        this.camZoom += (desiredZoom - this.camZoom) * 0.08;
        this.camX += (targetX - this.camX) * 0.12;
        this.camY += (targetY - this.camY) * 0.12;
        scale = this.camZoom;
        offsetX = this.viewW / 2 - this.camX * scale;
        offsetY = this.viewH / 2 - this.camY * scale;
      }
    } else {
      this.camX = this.arenaW / 2;
      this.camY = this.arenaH / 2;
      this.camZoom = baseFitScale;
    }

    const sx = this.screenShake > 0 ? randRange(-this.screenShake, this.screenShake) : 0;
    const sy = this.screenShake > 0 ? randRange(-this.screenShake, this.screenShake) : 0;

    ctx.translate(offsetX + sx, offsetY + sy);
    ctx.scale(scale, scale);

    this.drawArena(ctx);
    if (this.lobby.mode === 'standard' && this.dangerHazards.length > 0) {
      this.drawDangerHazards(ctx);
    }

    // Draw Chrono-Rind ticking time-echo rings beneath players
    for (const ec of this.chronoEchoes) {
      const prog = 1 - Math.max(0, ec.timer / ec.maxTimer);
      ctx.save();
      ctx.translate(ec.x, ec.y);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3.5;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(0, 0, ec.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(225,29,72,0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, ec.radius * prog, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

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
    for (const b of this.bananaPeels) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(13, -1, 11, 8);
      ctx.quadraticCurveTo(4, 3, 0, 8);
      ctx.quadraticCurveTo(-4, 3, -11, 8);
      ctx.quadraticCurveTo(-13, -1, 0, -10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#713f12';
      ctx.beginPath();
      ctx.arc(0, -10, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (const t of this.telegraphs) this.drawTelegraph(ctx, t);
    for (const pk of this.pickups) this.drawPickup(ctx, pk);
    for (const s of this.summons) this.drawSummon(ctx, s);
    this.drawConstellationLinks(ctx);
    this.drawRealmSummons(ctx);
    for (const e of this.enemies) this.drawEnemy(ctx, e);
    for (const il of this.illusions) this.drawIllusion(ctx, il);
    for (const p of this.players) {
      if (p.alive) this.drawPlayer(ctx, p);
    }
    for (const bm of this.beams) this.drawBeam(ctx, bm);
    for (const sl of this.slashes) this.drawSlash(ctx, sl);
    for (const pr of this.projectiles) this.drawProjectile(ctx, pr);
    this.drawSignatureWorldEffects(ctx);
    for (const pt of this.particles) this.drawParticle(ctx, pt);
    for (const tx of this.texts) this.drawFloatingText(ctx, tx);

    if (this.vsTimeStopTimer > 0) {
      ctx.fillStyle = 'rgba(139, 92, 246, 0.16)';
      ctx.fillRect(0, 0, this.arenaW, this.arenaH);
    }

    ctx.restore();
  }

  private drawArena(ctx: CanvasRenderingContext2D) {
    ctx.save();
    const isBlob = this.lobby.mode === 'blob_madness';
    const isMirror = this.lobby.mode === 'mirror_arena';
    const isJunk = this.lobby.mode === 'junkyard';
    const isGym = this.lobby.mode === 'gym';
    const isVs = this.lobby.mode === 'vs';
    const isBossRush = this.lobby.mode === 'boss_rush';
    const isGraveyard = this.lobby.mode === 'graveyard';
    const dangerDef = DANGER_MAP[this.danger];

    // Theme palettes matched to Blob Madness, Mirror Arena, Junkyard, The Gym, The Graveyard, VS Colosseum, Boss Rush, & unique Danger 0–5 realms
    const theme = isGraveyard
      ? {
          outer: '#0e1214',
          floor: this.isBossWave ? '#172022' : '#161a1e',
          floorAlt: '#1c2226',
          border: '#3ee89b',
          grid: 'rgba(156,246,217,0.06)',
          propMain: '#3ee89b',
          propDark: '#101518',
          accent: '#c9c2b2',
        }
      : isBossRush
      ? {
          outer: '#260b14',
          floor: this.wave === BOSS_RUSH_WAVES ? '#38101c' : '#2a1622',
          floorAlt: '#21101b',
          border: '#ffd166',
          grid: 'rgba(255,209,102,0.09)',
          propMain: '#e11d48',
          propDark: '#19080f',
          accent: '#ffd166',
        }
      : isVs
        ? {
            outer: '#4a2e1b',
            floor: '#b08b57',
            floorAlt: '#9e7a48',
            border: '#f5be41',
            grid: 'rgba(60,36,15,0.12)',
            propMain: '#d9a441',
            propDark: '#69431d',
            accent: '#f5be41',
          }
      : isBlob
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
        : isMirror
          ? {
              outer: '#1b2c47',
              floor: this.isBossWave ? '#27385c' : '#2d4768',
              floorAlt: '#3b5c82',
              border: '#b5f0ff',
              grid: 'rgba(186,242,255,0.16)',
              propMain: '#9cf2ff',
              propDark: '#1c324f',
              accent: '#f0fdff',
            }
          : isJunk
            ? {
                outer: '#2b2019',
                floor: this.isBossWave ? '#3b241d' : '#3a342e',
                floorAlt: '#2e2924',
                border: '#d99a3e',
                grid: 'rgba(255,200,115,0.06)',
                propMain: '#b87638',
                propDark: '#241d18',
                accent: '#f5be41',
              }
            : isGym
              ? {
                  outer: '#16191e',
                  floor: this.isBossWave ? '#2c2226' : '#242932',
                  floorAlt: '#1e222a',
                  border: '#ef4444',
                  grid: 'rgba(255,255,255,0.05)',
                  propMain: '#94a3b8',
                  propDark: '#171b21',
                  accent: '#f8fafc',
                }
              : {
                  outer: dangerDef.bgSecondary,
                  floor: this.isBossWave ? '#402229' : dangerDef.bgPrimary,
                  floorAlt: dangerDef.bgSecondary,
                  border: dangerDef.cardBorder,
                  grid: 'rgba(255,255,255,0.06)',
                  propMain: dangerDef.accentColor,
                  propDark: dangerDef.bgSecondary,
                  accent: dangerDef.accentColor,
                };

    if (!isBlob && !isMirror && !isJunk && !isGym && !isVs && !isGraveyard) {
      if (this.arenaShape === 'cage') {
        theme.outer = '#2c3138';
        theme.floor = this.isBossWave ? '#40292d' : '#3d424a';
        theme.border = '#8c96a6';
      } else if (this.arenaShape === 'corridor') {
        theme.floor = this.isBossWave ? '#422a2e' : '#40454d';
      } else if (this.arenaShape === 'circle') {
        theme.floor = this.isBossWave ? '#54352f' : '#856c47';
        theme.border = '#b58d58';
      }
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

      // Mirror Arena diagonal reflective prism sheen & mirrored floor tiles!
      if (isMirror) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(ARENA_PADDING, ARENA_PADDING, this.arenaW - ARENA_PADDING * 2, this.arenaH - ARENA_PADDING * 2, 12);
        ctx.clip();
        const grad = ctx.createLinearGradient(0, 0, this.arenaW, this.arenaH);
        grad.addColorStop(0, 'rgba(180,245,255,0.16)');
        grad.addColorStop(0.28, 'rgba(255,255,255,0.03)');
        grad.addColorStop(0.5, 'rgba(175,140,255,0.15)');
        grad.addColorStop(0.76, 'rgba(120,235,255,0.18)');
        grad.addColorStop(1, 'rgba(255,255,255,0.06)');
        ctx.fillStyle = grad;
        ctx.fillRect(ARENA_PADDING, ARENA_PADDING, this.arenaW - ARENA_PADDING * 2, this.arenaH - ARENA_PADDING * 2);

        // Diagonal mirror sheen streaks
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        for (let sx = -200; sx < this.arenaW + 200; sx += 290) {
          ctx.beginPath();
          ctx.moveTo(sx, 0);
          ctx.lineTo(sx + 80, 0);
          ctx.lineTo(sx - 180, this.arenaH);
          ctx.lineTo(sx - 260, this.arenaH);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Unique Danger 0–5 Realm Biome Scenery (standard mode only)
      if (!isBlob && !isMirror && !isJunk && !isGym && !isVs && !isBossRush && !isGraveyard) {
        this.drawDangerBiomeScenery(ctx, this.danger);
      }

      // Detailed The Graveyard bonus map scenery
      if (isGraveyard) {
        this.drawGraveyardScenery(ctx);
      }

      // Junkyard hazard stripe borders
      if (isJunk) {
        ctx.save();
        ctx.strokeStyle = 'rgba(245,190,65,0.45)';
        ctx.lineWidth = 6;
        ctx.setLineDash([28, 22]);
        ctx.strokeRect(ARENA_PADDING + 14, ARENA_PADDING + 14, this.arenaW - (ARENA_PADDING + 14) * 2, this.arenaH - (ARENA_PADDING + 14) * 2);
        ctx.setLineDash([]);
        ctx.restore();
      }

      // The Gym rubberized mat lanes, central lifting platform & chalk markings!
      if (isGym) {
        ctx.save();
        // Central weightlifting platform decal
        const platW = 460;
        const platH = 260;
        const px = this.arenaW / 2 - platW / 2;
        const py = this.arenaH / 2 - platH / 2;
        ctx.fillStyle = '#332820';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.roundRect(px, py, platW, platH, 10);
        ctx.fill();
        ctx.stroke();
        // Oak wood plank lines in center platform
        ctx.strokeStyle = 'rgba(245,190,65,0.16)';
        ctx.lineWidth = 2;
        for (let lx = px + 46; lx < px + platW; lx += 46) {
          ctx.beginPath();
          ctx.moveTo(lx, py + 4);
          ctx.lineTo(lx, py + platH - 4);
          ctx.stroke();
        }
        // Turf sprint lane on bottom half
        ctx.strokeStyle = 'rgba(239,68,68,0.28)';
        ctx.lineWidth = 4;
        ctx.setLineDash([22, 18]);
        ctx.strokeRect(ARENA_PADDING + 18, ARENA_PADDING + 18, this.arenaW - (ARENA_PADDING + 18) * 2, this.arenaH - (ARENA_PADDING + 18) * 2);
        ctx.setLineDash([]);
        // Gym floor branding stencil
        ctx.font = '900 42px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillText('IRON MELON GYM', this.arenaW / 2, this.arenaH / 2 + 14);
        ctx.restore();
      }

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
        ctx.lineWidth = isMirror ? 2.2 : 1.6;
        const step = isMirror ? 110 : 88;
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

      if (this.arenaShape === 'cage' && !isMirror && !isJunk) {
        ctx.fillStyle = '#adb8c7';
        for (let x = ARENA_PADDING + 24; x < this.arenaW - ARENA_PADDING; x += 72) {
          ctx.beginPath();
          ctx.arc(x, 19, 5, 0, Math.PI * 2);
          ctx.arc(x, this.arenaH - 19, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // DENSE LIVE MOVING CAT REFLECTIONS EVERYWHERE IN MIRROR ARENA!
    if (isMirror && this.phase !== 'TITLE') {
      const refOffsets = [
        [-1, 1, 0, 0],
        [1, -1, 0, 0],
        [-1, -1, 0, 0],
        [1, 1, 210, 0],
        [1, 1, -210, 0],
        [1, 1, 0, 170],
        [1, 1, 0, -170],
        [1, 1, 420, 0],
        [1, 1, -420, 0],
        [1, 1, 0, 340],
        [1, 1, 0, -340],
        [-1, 1, 260, -150],
        [1, -1, -260, 150],
        [-1, 1, -300, 180],
        [1, -1, 300, -180],
        [-1, -1, 240, 210],
        [-1, -1, -240, -210],
        [1, 1, 240, 220],
        [1, 1, -240, 220],
        [1, 1, 240, -220],
        [1, 1, -240, -220],
        [-1, 1, 520, 120],
      ];
      for (const p of this.players) {
        if (!p.alive) continue;
        const acc = CHARACTER_MAP[p.characterId].accessory;
        const drawW = 54 * p.bodyScale;
        const drawH = 60 * p.bodyScale;
        for (let ri = 0; ri < refOffsets.length; ri++) {
          const [fx, fy, ox, oy] = refOffsets[ri];
          const rx = fx < 0 ? this.arenaW - p.x + ox : p.x + ox;
          const ry = fy < 0 ? this.arenaH - p.y + oy : p.y + oy;
          if (rx < ARENA_PADDING + 18 || rx > this.arenaW - ARENA_PADDING - 18 || ry < ARENA_PADDING + 18 || ry > this.arenaH - ARENA_PADDING - 18) continue;
          ctx.save();
          ctx.translate(rx, ry);
          ctx.scale(fx * (p.facing < 0 ? -1 : 1), fy);
          ctx.globalAlpha = ri < 3 ? 0.56 : ri < 11 ? 0.42 : 0.3;
          if (this.playerImgLoaded && this.playerImg) {
            ctx.beginPath();
            ctx.ellipse(0, 0, drawW * 0.41, drawH * 0.44, 0, 0, Math.PI * 2);
            ctx.clip();
            ctx.filter = `hue-rotate(${acc.hueRotate}deg) saturate(${acc.saturate * 0.92}) brightness(${acc.brightness * 1.12})`;
            ctx.drawImage(this.playerImg, -drawW * 0.56, -drawH * 0.52, drawW * 1.12, drawH * 1.06);
          } else {
            ctx.fillStyle = '#9cf2ff';
            ctx.beginPath();
            ctx.ellipse(0, 0, 20 * p.bodyScale, 23 * p.bodyScale, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();

          ctx.save();
          ctx.strokeStyle = 'rgba(180,248,255,0.34)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(rx, ry, drawW * 0.42, drawH * 0.45, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // Colosseum crowd banner emblems & center duel ring
    if (isVs) {
      ctx.save();
      const cx = this.arenaW / 2;
      const cy = this.arenaH / 2;
      ctx.strokeStyle = 'rgba(245,190,65,0.42)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, 128, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(220,38,38,0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 98, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '900 32px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(60,36,15,0.16)';
      ctx.fillText(`ROUND ${this.vsRound} / ${VS_MAX_ROUNDS}`, cx, cy + 12);
      ctx.restore();
    }

    // Lush themed scenery props matching map name, Danger tier, Blob Madness, Mirror Arena & Junkyard!
    for (let i = 0; i < this.props.length; i++) {
      const prop = this.props[i];
      const px = prop.rx * this.arenaW;
      const py = prop.ry * this.arenaH;
      ctx.save();
      ctx.translate(px, py);

      if (isMirror) {
        // Floating glassy prism tiles & crystal floor facets
        ctx.rotate(prop.angle + Math.sin(this.runTimeSec * 0.6 + i) * 0.04);
        ctx.globalAlpha = 0.34;
        ctx.fillStyle = i % 2 === 0 ? '#9cf2ff' : '#d8b4ff';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -prop.size * 1.15);
        ctx.lineTo(prop.size * 0.72, 0);
        ctx.lineTo(0, prop.size * 1.15);
        ctx.lineTo(-prop.size * 0.72, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (isGym) {
        // Subtle floor gym props: weight plates, chalk smudges & stray mini dumbbells
        const gk = i % 4;
        if (gk === 0) {
          ctx.globalAlpha = 0.28;
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath();
          ctx.ellipse(0, 0, prop.size * 1.4, prop.size * 0.9, prop.angle, 0, Math.PI * 2);
          ctx.fill();
        } else if (gk === 1) {
          ctx.globalAlpha = 0.36;
          ctx.fillStyle = i % 8 === 1 ? '#dc2626' : '#2563eb';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, prop.size * 0.85, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#1e293b';
          ctx.beginPath();
          ctx.arc(0, 0, prop.size * 0.28, 0, Math.PI * 2);
          ctx.fill();
        } else if (gk === 2) {
          ctx.rotate(prop.angle);
          ctx.globalAlpha = 0.32;
          ctx.fillStyle = '#64748b';
          ctx.fillRect(-prop.size * 0.9, -2.5, prop.size * 1.8, 5);
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(-prop.size * 1.0, -6, 7, 12);
          ctx.fillRect(prop.size * 1.0 - 7, -6, 7, 12);
        }
      } else if (isJunk) {
        // Detailed ground gears, bolts, cracked microwaves & oil puddles!
        const kind = i % 4;
        if (kind === 0) {
          ctx.rotate(prop.angle);
          ctx.globalAlpha = 0.45;
          this.drawGearShape(ctx, 0, 0, prop.size * 0.95, 8, '#7a5d42', '#3d2c1e');
        } else if (kind === 1) {
          ctx.rotate(prop.angle * 0.3);
          ctx.globalAlpha = 0.42;
          ctx.fillStyle = '#241a12';
          ctx.beginPath();
          ctx.ellipse(0, 0, prop.size * 1.4, prop.size * 0.85, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === 2) {
          ctx.globalAlpha = 0.48;
          ctx.fillStyle = '#9aa3ad';
          ctx.strokeStyle = '#26211d';
          ctx.lineWidth = 1.8;
          ctx.fillRect(-prop.size * 0.9, -prop.size * 0.55, prop.size * 1.8, prop.size * 1.1);
          ctx.strokeRect(-prop.size * 0.9, -prop.size * 0.55, prop.size * 1.8, prop.size * 1.1);
          ctx.fillStyle = '#314247';
          ctx.fillRect(-prop.size * 0.7, -prop.size * 0.35, prop.size * 0.95, prop.size * 0.7);
        } else {
          ctx.rotate(prop.angle);
          ctx.globalAlpha = 0.46;
          ctx.fillStyle = '#b87638';
          ctx.beginPath();
          ctx.arc(0, 0, prop.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#2e2924';
          ctx.beginPath();
          ctx.arc(0, 0, prop.size * 0.18, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (isBlob) {
        if (prop.kind === 'bush' || prop.kind === 'coral') {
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

    // Solid Obstacles: Mirror Maze Walls | Junkyard Gear/Microwave/Vacuum Piles | Cedar Planters
    for (let oi = 0; oi < this.obstacles.length; oi++) {
      const ob = this.obstacles[oi];
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.roundRect(ob.x + 6, ob.y + 10, ob.w, ob.h, isMirror ? 6 : 14);
      ctx.fill();

      if (isMirror) {
        const g = ctx.createLinearGradient(ob.x, ob.y, ob.x + ob.w, ob.y + ob.h);
        g.addColorStop(0, '#c8f8ff');
        g.addColorStop(0.35, '#598bb3');
        g.addColorStop(0.55, '#eefcff');
        g.addColorStop(0.85, '#3b5d8c');
        g.addColorStop(1, '#9de9ff');
        ctx.fillStyle = g;
        ctx.strokeStyle = '#e6fbff';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 6);
        ctx.fill();
        ctx.stroke();

        // Sharp diagonal mirror reflection streaks
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(ob.x + 2, ob.y + 2, ob.w - 4, ob.h - 4, 4);
        ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        ctx.beginPath();
        ctx.moveTo(ob.x - 10, ob.y + ob.h);
        ctx.lineTo(ob.x + ob.w * 0.36, ob.y);
        ctx.lineTo(ob.x + ob.w * 0.56, ob.y);
        ctx.lineTo(ob.x + ob.w * 0.14, ob.y + ob.h);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (isJunk) {
        // Rusted scrap mound base + detailed gears, old microwave & vacuum cleaner!
        ctx.fillStyle = '#47362a';
        ctx.strokeStyle = '#c4833b';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 14);
        ctx.fill();
        ctx.stroke();

        const cx = ob.x + ob.w / 2;
        const cy = ob.y + ob.h / 2;

        // Big layered interlocking rusted gears
        this.drawGearShape(ctx, cx - ob.w * 0.24, cy + ob.h * 0.14, Math.min(ob.w, ob.h) * 0.34, 10, '#8f633a', '#3b2819');
        this.drawGearShape(ctx, cx + ob.w * 0.24, cy - ob.h * 0.16, Math.min(ob.w, ob.h) * 0.28, 8, '#a6a8ab', '#383a3d');

        // Detailed Old Microwave in the pile!
        const mwW = 68;
        const mwH = 44;
        const mwX = cx - mwW * 0.6;
        const mwY = cy - mwH * 0.55;
        ctx.fillStyle = '#c4c1b5';
        ctx.strokeStyle = '#241c17';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(mwX, mwY, mwW, mwH, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#263238';
        ctx.fillRect(mwX + 6, mwY + 7, 38, 30);
        ctx.fillStyle = 'rgba(255,190,70,0.22)';
        ctx.fillRect(mwX + 9, mwY + 10, 32, 24);
        ctx.fillStyle = '#3d454a';
        ctx.fillRect(mwX + 49, mwY + 8, 13, 12);
        ctx.fillStyle = '#f5be41';
        ctx.beginPath();
        ctx.arc(mwX + 55.5, mwY + 29, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Old Vacuum Cleaner canister + suction hose peeking out!
        ctx.strokeStyle = '#1f2329';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx + 12, cy + 16);
        ctx.quadraticCurveTo(cx + 42, cy + 44, cx + 52, cy + 14);
        ctx.stroke();
        ctx.fillStyle = oi % 2 === 0 ? '#c9493b' : '#3a7ca5';
        ctx.strokeStyle = '#1c1816';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(cx + 18, cy + 20, 20, 14, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#4f565e';
        ctx.fillRect(cx + 44, cy + 6, 16, 10);
      } else if (isGym) {
        // 4 Detailed Gym Equipment Stations: Treadmill Bank, Squat Rack, Bench Press, Dumbbell Rack!
        const st = oi % 4;
        // Rubber equipment mat underneath
        ctx.fillStyle = '#14171c';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(ob.x, ob.y, ob.w, ob.h, 10);
        ctx.fill();
        ctx.stroke();

        if (st === 0 || st === 3) {
          // Detailed Twin Treadmills with animated running belt, side rails & glowing LED console!
          for (let ti = 0; ti < 2; ti++) {
            const tx = ob.x + 14 + ti * 82;
            const ty = ob.y + 12;
            const tw = 74;
            const th = ob.h - 24;
            // Chassis frame
            ctx.fillStyle = '#334155';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.roundRect(tx, ty, tw, th, 6);
            ctx.fill();
            ctx.stroke();
            // Dark running belt
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(tx + 10, ty + 18, tw - 20, th - 26);
            // Animated moving belt lines
            ctx.strokeStyle = 'rgba(148,163,184,0.38)';
            ctx.lineWidth = 2;
            const offset = (this.runTimeSec * 46 + ti * 9) % 14;
            for (let by = ty + 20 + offset; by < ty + th - 10; by += 14) {
              ctx.beginPath();
              ctx.moveTo(tx + 12, by);
              ctx.lineTo(tx + tw - 12, by);
              ctx.stroke();
            }
            // Brushed steel handrails
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(tx + 4, ty + 6, 5, 42);
            ctx.fillRect(tx + tw - 9, ty + 6, 5, 42);
            // Console display bar with bright cyan/green LEDs
            ctx.fillStyle = '#1e293b';
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.roundRect(tx + 6, ty + 2, tw - 12, 16, 4);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(tx + 14, ty + 7, 16, 5);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(tx + 34, ty + 7, 14, 5);
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(tx + 56, ty + 9.5, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (st === 1) {
          // Heavy Squat Rack + Loaded Olympic Barbell!
          const cx = ob.x + ob.w / 2;
          const cy = ob.y + ob.h / 2;
          // Uprights
          ctx.fillStyle = '#475569';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2.6;
          ctx.fillRect(ob.x + 30, ob.y + 12, 14, ob.h - 24);
          ctx.strokeRect(ob.x + 30, ob.y + 12, 14, ob.h - 24);
          ctx.fillRect(ob.x + ob.w - 44, ob.y + 12, 14, ob.h - 24);
          ctx.strokeRect(ob.x + ob.w - 44, ob.y + 12, 14, ob.h - 24);
          // Crossbar
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(ob.x + 30, ob.y + 16, ob.w - 60, 10);
          // Barbell shaft
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(ob.x + 12, cy - 3, ob.w - 24, 6);
          // Stacked crimson & blue weight plates
          const plates = [
            { dx: 18, h: 48, c: '#dc2626' },
            { dx: 26, h: 38, c: '#2563eb' },
            { dx: ob.w - 26, h: 48, c: '#dc2626' },
            { dx: ob.w - 34, h: 38, c: '#2563eb' },
          ];
          for (const pl of plates) {
            ctx.fillStyle = pl.c;
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2;
            ctx.fillRect(ob.x + pl.dx, cy - pl.h / 2, 8, pl.h);
            ctx.strokeRect(ob.x + pl.dx, cy - pl.h / 2, 8, pl.h);
          }
          // Rack safety pins
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(cx - 56, cy + 16, 4.5, 0, Math.PI * 2);
          ctx.arc(cx + 56, cy + 16, 4.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Bench Press + Heavy Dumbbell Rack!
          // Leather bench pad
          ctx.fillStyle = '#7f1d1d';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(ob.x + 22, ob.y + 30, 82, 34, 8);
          ctx.fill();
          ctx.stroke();
          // Rack chrome posts & barbell above head
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(ob.x + 30, ob.y + 12, 8, 72);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(ob.x + 26, ob.y + 12, 16, 16);
          ctx.fillRect(ob.x + 26, ob.y + 68, 16, 16);
          // Dumbbell rack on right side
          ctx.fillStyle = '#334155';
          ctx.fillRect(ob.x + 118, ob.y + 12, 54, ob.h - 24);
          for (let di = 0; di < 3; di++) {
            const dy = ob.y + 24 + di * 26;
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(ob.x + 126, dy - 3, 38, 6);
            ctx.fillStyle = di === 0 ? '#ef4444' : di === 1 ? '#fbbf24' : '#38bdf8';
            ctx.beginPath();
            ctx.roundRect(ob.x + 122, dy - 9, 10, 18, 2);
            ctx.roundRect(ob.x + 158, dy - 9, 10, 18, 2);
            ctx.fill();
          }
        }
      } else {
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
    }
    ctx.restore();
  }

  private drawGearShape(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    outerR: number,
    teeth: number,
    fill: string,
    stroke: string
  ) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.4;
    const innerR = outerR * 0.78;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a = (Math.PI * i) / teeth;
      const r = i % 2 === 0 ? outerR : innerR;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = stroke;
    ctx.beginPath();
    ctx.arc(0, 0, outerR * 0.34, 0, Math.PI * 2);
    ctx.fill();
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
    if (pool.isFireTrail) {
      const r = pool.radius * (0.42 + 0.58 * ratio);
      const t = this.runTimeSec;
      const seed = pool.x * 0.07 + pool.y * 0.05;
      const flickA = Math.sin(t * 24 + seed) * 5;
      const flickB = Math.cos(t * 19 + seed * 1.3) * 4;
      const isBlue = Boolean(pool.isBlueFire);

      // Subtle dark scorch/plasma rim on the arena floor
      ctx.globalAlpha = ratio * (isBlue ? 0.36 : 0.32);
      ctx.fillStyle = isBlue ? '#082f49' : '#2c1108';
      ctx.beginPath();
      ctx.ellipse(pool.x, pool.y + 3, r * 1.24, r * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();

      // Outer billowing flame body
      ctx.globalAlpha = ratio * (isBlue ? 0.88 : 0.82);
      const outerGrad = ctx.createRadialGradient(
        pool.x,
        pool.y - 2,
        r * 0.12,
        pool.x,
        pool.y,
        r * 1.15
      );
      if (isBlue) {
        outerGrad.addColorStop(0, '#f0f9ff');
        outerGrad.addColorStop(0.32, '#38bdf8');
        outerGrad.addColorStop(0.68, '#1d4ed8');
        outerGrad.addColorStop(1, 'rgba(29,78,216,0)');
      } else {
        outerGrad.addColorStop(0, '#fff7b0');
        outerGrad.addColorStop(0.34, '#ff981a');
        outerGrad.addColorStop(0.7, '#e63315');
        outerGrad.addColorStop(1, 'rgba(230,51,21,0)');
      }
      ctx.fillStyle = outerGrad;
      ctx.beginPath();
      ctx.arc(pool.x, pool.y, r * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // Animated rising multi-tongue flames!
      const tongueCount = isBlue ? 5 : 4;
      for (let ti = 0; ti < tongueCount; ti++) {
        const ang = (ti / tongueCount) * Math.PI * 2 + Math.sin(t * 9 + seed + ti) * 0.35;
        const tx = pool.x + Math.cos(ang) * r * 0.42;
        const ty = pool.y + Math.sin(ang) * r * 0.28;
        const th = r * (0.72 + 0.35 * Math.sin(t * 20 + ti * 1.9 + seed));
        ctx.globalAlpha = ratio * (isBlue ? 0.82 : 0.76);
        ctx.fillStyle = isBlue ? (ti % 2 === 0 ? '#0284c7' : '#38bdf8') : (ti % 2 === 0 ? '#ea580c' : '#f97316');
        ctx.beginPath();
        ctx.moveTo(tx - r * 0.26, ty + 4);
        ctx.quadraticCurveTo(tx + flickA * 0.5, ty - th * 0.75, tx + flickB * 0.3, ty - th);
        ctx.quadraticCurveTo(tx + r * 0.2, ty - th * 0.5, tx + r * 0.26, ty + 4);
        ctx.closePath();
        ctx.fill();
      }

      // White-hot incandescent inner core
      ctx.globalAlpha = ratio * 0.92;
      ctx.fillStyle = isBlue ? '#e0f2fe' : '#fef08a';
      ctx.beginPath();
      ctx.ellipse(pool.x, pool.y - Math.abs(flickA) * 0.4, r * 0.42, r * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();

      // Floating animated ember sparks rising above the trail
      ctx.fillStyle = isBlue ? '#bae6fd' : '#fde047';
      for (let si = 0; si < (isBlue ? 3 : 2); si++) {
        const cycle = (t * 2.2 + si * 0.37 + seed * 0.1) % 1;
        const sx = pool.x + Math.sin(seed * 3 + si * 2.1 + t * 6) * r * 0.55;
        const sy = pool.y - cycle * r * 1.65;
        ctx.globalAlpha = ratio * (1 - cycle) * 0.95;
        ctx.beginPath();
        ctx.arc(sx, sy, (isBlue ? 3.2 : 2.3) * (1 - cycle * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle wispy smoke puff near end of trail life
      if (ratio < 0.65) {
        ctx.globalAlpha = (0.65 - ratio) * 0.28;
        ctx.fillStyle = isBlue ? '#93c5fd' : '#57534e';
        ctx.beginPath();
        ctx.arc(pool.x + flickB * 0.8, pool.y - r * 0.85, r * 0.48, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (pool.isFuelPool) {
      const r = pool.radius * (0.65 + 0.35 * ratio);
      const t = this.runTimeSec;
      const seed = pool.x * 0.05 + pool.y * 0.07;
      ctx.globalAlpha = clamp(ratio, 0.25, 1) * 0.88;
      // Dark viscous oil slick base
      const g = ctx.createRadialGradient(pool.x - r * 0.2, pool.y - r * 0.18, r * 0.1, pool.x, pool.y, r * 1.1);
      g.addColorStop(0, '#3b2b1d');
      g.addColorStop(0.55, '#1c1917');
      g.addColorStop(1, 'rgba(12,10,9,0.72)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(pool.x, pool.y, r * 1.12, r * 0.86, Math.sin(seed) * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Iridescent amber/teal gasoline sheen swirls
      ctx.globalAlpha = clamp(ratio, 0.2, 1) * 0.52;
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.ellipse(pool.x - r * 0.24 + Math.sin(t * 2 + seed) * 3, pool.y - r * 0.18, r * 0.42, r * 0.22, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.globalAlpha = clamp(ratio, 0.15, 1) * 0.35;
      ctx.beginPath();
      ctx.ellipse(pool.x + r * 0.26, pool.y + r * 0.15, r * 0.32, r * 0.15, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(254,240,138,0.68)';
      ctx.beginPath();
      ctx.ellipse(pool.x - r * 0.36, pool.y - r * 0.26, r * 0.18, r * 0.08, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (pool.isAcidPool) {
      const r = pool.radius * (0.65 + 0.35 * ratio);
      const t = this.runTimeSec;
      const seed = pool.x * 0.09 + pool.y * 0.03;
      ctx.globalAlpha = clamp(ratio, 0.2, 1) * 0.72;
      const ag = ctx.createRadialGradient(pool.x, pool.y, r * 0.12, pool.x, pool.y, r * 1.12);
      ag.addColorStop(0, '#d9f99d');
      ag.addColorStop(0.5, '#65a30d');
      ag.addColorStop(1, 'rgba(54,83,20,0.45)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.ellipse(pool.x, pool.y, r * 1.08, r * 0.88, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#bef264';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // Rising acid bubbles
      for (let bi = 0; bi < 4; bi++) {
        const cyc = (t * 1.8 + bi * 0.29 + seed * 0.1) % 1;
        const bx = pool.x + Math.cos(seed + bi * 2.1) * r * 0.48;
        const by = pool.y + Math.sin(seed + bi * 1.7) * r * 0.32 - cyc * 6;
        const br = (2.5 + (bi % 2) * 2) * Math.sin(cyc * Math.PI);
        ctx.fillStyle = '#ecfccb';
        ctx.globalAlpha = ratio * 0.85;
        ctx.beginPath();
        ctx.arc(bx, by, Math.max(0.5, br), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (pool.isSlimeTrail) {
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

  private drawStatusCoatings(
    ctx: CanvasRenderingContext2D,
    r: number,
    fueled: boolean,
    burning: boolean,
    isDouble: boolean,
    seed: number
  ) {
    const t = this.runTimeSec;
    if (fueled) {
      ctx.save();
      // Glossy dark oil slick coating splashed across the body
      ctx.fillStyle = 'rgba(20, 14, 10, 0.56)';
      ctx.beginPath();
      ctx.ellipse(0, r * 0.08, r * 0.92, r * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();
      // Amber & rainbow oily highlights clinging to the surface
      ctx.fillStyle = 'rgba(245, 158, 11, 0.46)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.3, -r * 0.18, r * 0.34, r * 0.22, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.beginPath();
      ctx.ellipse(r * 0.24, r * 0.2, r * 0.28, r * 0.14, 0.4, 0, Math.PI * 2);
      ctx.fill();
      // Falling viscous amber gasoline drips
      for (let d = 0; d < 3; d++) {
        const cyc = (t * 2.1 + d * 0.34 + seed * 0.11) % 1;
        const dx = (d - 1) * r * 0.45 + Math.sin(seed + d) * 3;
        const dy = r * 0.2 + cyc * r * 0.95;
        ctx.globalAlpha = 1 - cyc * 0.75;
        ctx.fillStyle = d === 1 ? '#d97706' : '#1c1917';
        ctx.beginPath();
        ctx.moveTo(dx, dy - 5);
        ctx.quadraticCurveTo(dx + 4, dy + 2, dx, dy + 5);
        ctx.quadraticCurveTo(dx - 4, dy + 2, dx, dy - 5);
        ctx.fill();
      }
      ctx.restore();
    }
    if (burning) {
      ctx.save();
      const mult = isDouble ? 1.48 : 1.0;
      const tongues = isDouble ? 7 : 5;
      // Soft glowing heat halo behind flames
      const halo = ctx.createRadialGradient(0, -r * 0.15, r * 0.15, 0, -r * 0.1, r * 1.45 * mult);
      halo.addColorStop(0, isDouble ? 'rgba(255,255,200,0.65)' : 'rgba(255,190,60,0.45)');
      halo.addColorStop(0.55, isDouble ? 'rgba(255,110,20,0.42)' : 'rgba(239,68,68,0.28)');
      halo.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, -r * 0.1, r * 1.45 * mult, 0, Math.PI * 2);
      ctx.fill();
      // Animated rising multi-layer flame tongues wrapping the body
      for (let i = 0; i < tongues; i++) {
        const frac = (i / Math.max(1, tongues - 1)) - 0.5;
        const fx = frac * r * 1.5;
        const sway = Math.sin(t * 22 + i * 1.7 + seed) * r * 0.18;
        const fh = r * (0.85 + 0.35 * Math.sin(t * 26 + i * 2.3 + seed)) * mult;
        const fw = r * 0.36 * mult;
        ctx.fillStyle = isDouble ? (i % 2 === 0 ? '#f97316' : '#fbbf24') : (i % 2 === 0 ? '#dc2626' : '#f97316');
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.moveTo(fx - fw, r * 0.3);
        ctx.quadraticCurveTo(fx - fw * 0.4 + sway, r * 0.05 - fh * 0.55, fx + sway, -fh);
        ctx.quadraticCurveTo(fx + fw * 0.4 + sway, r * 0.05 - fh * 0.55, fx + fw, r * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = isDouble ? '#fffbeb' : '#fde047';
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        ctx.moveTo(fx - fw * 0.5, r * 0.25);
        ctx.quadraticCurveTo(fx + sway * 0.6, -fh * 0.35, fx + sway * 0.5, -fh * 0.65);
        ctx.quadraticCurveTo(fx + fw * 0.35 + sway * 0.3, -fh * 0.25, fx + fw * 0.5, r * 0.25);
        ctx.closePath();
        ctx.fill();
      }
      // Rising embers
      for (let ei = 0; ei < (isDouble ? 4 : 2); ei++) {
        const cyc = (t * 2.8 + ei * 0.27 + seed * 0.13) % 1;
        const ex = Math.sin(t * 8 + ei * 2.4 + seed) * r * 0.72;
        const ey = -r * 0.2 - cyc * r * 1.65 * mult;
        ctx.globalAlpha = (1 - cyc) * 0.95;
        ctx.fillStyle = isDouble ? '#fef9c3' : '#fdba74';
        ctx.beginPath();
        ctx.arc(ex, ey, (isDouble ? 3.2 : 2.3) * (1 - cyc * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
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

  private drawIllusion(ctx: CanvasRenderingContext2D, il: PhantasmIllusion) {
    const owner = this.players[il.ownerSlot];
    const acc = owner ? CHARACTER_MAP[owner.characterId].accessory : CHARACTER_MAP.phantasm.accessory;
    const ratio = clamp(il.life / il.maxLife, 0, 1);
    const bob = Math.abs(Math.sin(il.walkAnim)) * 3.8;
    const drawW = 54;
    const drawH = 60;

    ctx.save();
    ctx.globalAlpha = Math.max(0.2, ratio * 0.68);
    ctx.translate(il.x, il.y - bob);
    if (il.facing < 0) ctx.scale(-1, 1);
    if (this.playerImgLoaded && this.playerImg) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0, drawW * 0.41, drawH * 0.44, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.filter = `hue-rotate(${acc.hueRotate}deg) saturate(${acc.saturate}) brightness(1.22)`;
      ctx.drawImage(this.playerImg, -drawW * 0.56, -drawH * 0.52, drawW * 1.12, drawH * 1.06);
      ctx.restore();
    }
    ctx.strokeStyle = '#9cf2ff';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.ellipse(0, 0, drawW * 0.43, drawH * 0.46, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawPlayer(ctx: CanvasRenderingContext2D, p: PlayerState) {
    // THE FINAL MELON transformed: render the exact boss model at full boss size!
    if (p.morphBossId && (p.morphTimer ?? 0) > 0) {
      const arch = BOSS_ARCHETYPE_MAP[p.morphBossId];
      const proxyEnemy: Enemy = {
        id: -1,
        kind: 'boss',
        bossArchetypeId: p.morphBossId,
        x: p.x,
        y: p.y,
        vx: p.vx,
        vy: p.vy,
        radius: arch.radius,
        hp: p.hp,
        maxHp: p.stats.maxHp,
        speed: arch.speed,
        damage: 1,
        seedValue: 0,
        hitFlash: p.hitFlash,
        wobble: this.runTimeSec * 4,
        facingAngle: p.facing >= 0 ? 0 : Math.PI,
        stateTimer: 0,
        attackCooldown: 0,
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
        bossMoveIdx: p.morphMoveIdx ?? 0,
        bossLaserAngle: p.morphLaserAngle ?? 0,
        bossLaserTimer: p.morphLaserTimer ?? 0,
        bossAttackLabel: '',
      };
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(0, arch.radius * 0.78, arch.radius * 0.9, arch.radius * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      if (p.morphBossId === 'old_mech') {
        this.drawOldMechBoss(ctx, proxyEnemy, p.hitFlash > 0);
      } else if (p.morphBossId === 'big_al') {
        this.drawBigAlBoss(ctx, proxyEnemy, p.hitFlash > 0);
      } else if (p.morphBossId === 'king_blobfish') {
        this.drawDetailedBlobfish(ctx, proxyEnemy, p.hitFlash > 0, false);
      } else if (p.morphBossId === 'prism_sovereign') {
        this.drawDetailedGlassEnemy(ctx, proxyEnemy, p.hitFlash > 0, false);
      } else if (p.morphBossId === 'chrono_rind') {
        this.drawChronoOrSovereignBoss(ctx, proxyEnemy, p.hitFlash > 0, true);
      } else {
        this.drawDangerBossArchetype(ctx, proxyEnemy, p.hitFlash > 0);
      }
      // Subtle gold morph countdown ring around transformed Final Melon (10s max)
      const frac = Math.max(0, (p.morphTimer ?? 0) / (p.morphDuration ?? 10.0));
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, arch.radius + 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      ctx.stroke();
      if ((p.fueledTimer ?? 0) > 0 || (p.burnTimer ?? 0) > 0) {
        this.drawStatusCoatings(ctx, arch.radius, (p.fueledTimer ?? 0) > 0, (p.burnTimer ?? 0) > 0, Boolean(p.burnIsDouble), p.slot * 7 + 3);
      }
      ctx.restore();
      return;
    }

    const def = CHARACTER_MAP[p.characterId];
    const binding = getPlayerBinding(p.slot, this.lobby.playerCount);
    const acc = def.accessory;
    const bs = p.bodyScale;
    const bob = Math.abs(Math.sin(p.walkAnim)) * 3.8 * bs;
    const flyHeight = (p.skyFlightTimer ?? 0) > 0 ? 82 + Math.sin(this.runTimeSec * 8) * 6 : 0;
    const shadowScale = flyHeight > 0 ? 0.62 : 1;

    ctx.save();
    ctx.fillStyle = flyHeight > 0 ? 'rgba(0,0,0,0.22)' : 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 18 * bs, 21 * bs * shadowScale, 9 * bs * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (this.players.length > 1 && this.phase !== 'TITLE') {
      const ringColor = this.lobby.mode === 'vs'
        ? (this.lobby.vsFormat !== 'brawl' ? (p.vsTeam === 0 ? '#fb7185' : '#38bdf8') : binding.color)
        : binding.color;
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = this.lobby.mode === 'vs' ? 3.8 : 2.5;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 18 * bs, 26 * bs, 11.5 * bs, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if ((p.frozenTimer ?? 0) > 0) {
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 4;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if ((p.confusedTimer ?? 0) > 0) {
      ctx.font = '900 18px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f472b6';
      ctx.fillText('?', p.x + Math.sin(this.runTimeSec * 8) * 6, p.y - 42 * bs);
    }

    if (p.shieldHp > 0) {
      ctx.strokeStyle = '#9cf0ff';
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(p.x, p.y - flyHeight, p.radius + 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.save();
    ctx.translate(p.x, p.y - bob - flyHeight);
    if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 18) % 2 === 0 && this.phase === 'PLAYING') {
      ctx.globalAlpha = 0.65;
    }
    if (p.facing < 0) ctx.scale(-1, 1);

    // THE NEW MECH — Massive Chunky Detailed Limbs Matching The Old Mech Boss!
    // (W1 Right Arm aims in 360° toward nearest enemy, W5 Left Cannon Arm, W10 Heavy Piston Legs, W15 Dome Helmet!)
    const mechStage = def.isNewMech ? (p.mechStage ?? 1) : 0;
    const gymStage = def.gymMuscle ? (p.gymMuscleStage ?? 0) : 0;

    if (mechStage >= 3) {
      const stride = Math.sin(p.walkAnim) * (flyHeight > 0 ? 2 : 9);
      // Heavy armored thighs, knee joints, hydraulic shins & wide industrial boots
      for (let side = -1; side <= 1; side += 2) {
        const lx = side * 14;
        const off = side === -1 ? stride * 0.55 : -stride * 0.55;
        // Hydraulic rear strut
        ctx.fillStyle = '#475569';
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(lx - 10, 12, 20, 22 + off * 0.35, 5);
        ctx.fill();
        ctx.stroke();
        // Hazard knee-joint drum
        ctx.fillStyle = '#d98934';
        ctx.beginPath();
        ctx.arc(lx, 24 + off * 0.25, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#18181b';
        ctx.beginPath();
        ctx.arc(lx, 24 + off * 0.25, 3, 0, Math.PI * 2);
        ctx.fill();
        // Heavy armored lower boot
        ctx.fillStyle = '#6c757d';
        ctx.beginPath();
        ctx.roundRect(lx - 12, 28 + off * 0.35, 25, 13, 4);
        ctx.fill();
        ctx.stroke();
        // Metallic toe cap & rivets
        ctx.fillStyle = '#9aa3ad';
        ctx.fillRect(lx - 8, 32 + off * 0.35, 16, 4);
        if (flyHeight > 0) {
          // Animated glowing jet thruster cones during Sky Flight
          const flameH = 26 + Math.random() * 14;
          const fg = ctx.createLinearGradient(lx, 40, lx, 40 + flameH);
          fg.addColorStop(0, '#fff7b0');
          fg.addColorStop(0.4, '#ff9824');
          fg.addColorStop(1, 'rgba(239,68,68,0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.moveTo(lx - 9, 40);
          ctx.lineTo(lx, 40 + flameH);
          ctx.lineTo(lx + 9, 40);
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    if (mechStage >= 2) {
      // Oversized Left Mechanical Missile-Cannon Gauntlet Arm (rear side, chunky armored!)
      ctx.save();
      // Shoulder pauldron
      ctx.fillStyle = '#5c6670';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(-36, -18, 22, 24, 6);
      ctx.fill();
      ctx.stroke();
      // Hazard stripe on pauldron
      ctx.fillStyle = '#f5be41';
      ctx.fillRect(-33, -12, 16, 5);
      // Heavy twin-tube launcher forearm
      ctx.fillStyle = '#4f5861';
      ctx.beginPath();
      ctx.roundRect(-52, -11, 28, 22, 5);
      ctx.fill();
      ctx.stroke();
      // Dual rocket barrels with glowing amber cores
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(-58, -9, 10, 8, 2);
      ctx.roundRect(-58, 1, 10, 8, 2);
      ctx.fill();
      ctx.fillStyle = '#ff6e2b';
      ctx.beginPath();
      ctx.arc(-55, -5, 3, 0, Math.PI * 2);
      ctx.arc(-55, 5, 3, 0, Math.PI * 2);
      ctx.fill();
      // Energy hose linking shoulder to torso
      ctx.strokeStyle = '#ff9c24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-18, -14);
      ctx.quadraticCurveTo(-24, -26, -12, -20);
      ctx.stroke();
      ctx.restore();
    }

    // Gym Bro Cat visible bulging muscles behind/flanking the torso (scales up across stages 0..6!)
    if (def.gymMuscle) {
      const m = 1 + gymStage * 0.24;
      const flexBob = Math.sin(p.walkAnim * 1.1) * 2;
      const skin = '#f5b895';
      const shade = '#c97e59';
      for (let side = -1; side <= 1; side += 2) {
        ctx.save();
        ctx.translate(side * (16 + gymStage * 3.8), -2 + flexBob * side * 0.5);
        ctx.scale(side, 1);
        ctx.fillStyle = skin;
        ctx.strokeStyle = '#2c1810';
        ctx.lineWidth = 2.6;
        // Massive deltoid / shoulder sphere
        ctx.beginPath();
        ctx.arc(0, -6, (9.5 + gymStage * 1.7) * Math.min(1.8, m * 0.88), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Bulging bicep peak
        ctx.beginPath();
        ctx.ellipse(7 + gymStage * 1.5, 4, (7.5 + gymStage * 1.6), (11 + gymStage * 2.0), -0.32, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Thick muscular forearm + clenched fist
        ctx.beginPath();
        ctx.ellipse(12 + gymStage * 2.2, 13, 6.5 + gymStage * 1.1, 8 + gymStage * 1.3, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Muscle definition crease & highlight
        ctx.strokeStyle = shade;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(6 + gymStage * 1.2, 3, 4.5 + gymStage * 0.9, -1.2, 0.9);
        ctx.stroke();
        if (gymStage >= 4) {
          // Veiny peak-pump vascular line!
          ctx.strokeStyle = 'rgba(220,38,38,0.6)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(2, 0);
          ctx.lineTo(8 + gymStage, -2);
          ctx.lineTo(12 + gymStage, 5);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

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

    // Gym Bro Cat sweatband + lifting tank strap
    if (def.gymMuscle) {
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#1f1714';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-drawW * 0.36, -drawH * 0.32, drawW * 0.72, 8 + gymStage * 0.6, 3);
      ctx.fill();
      ctx.stroke();
      // White sweat stripe
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-drawW * 0.32, -drawH * 0.32 + 2.5, drawW * 0.64, 2);
    }

    if (mechStage >= 4) {
      // W15+ Heavy Industrial Mech Dome Helmet + Visor Slit + Antenna
      ctx.fillStyle = '#64748b';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -10, drawW * 0.48, Math.PI * 0.96, Math.PI * 0.04);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Armored brow plate
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.roundRect(-drawW * 0.46, -18, drawW * 0.92, 10, 4);
      ctx.fill();
      ctx.stroke();
      // Glowing amber visor slit
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-13, -16, 28, 7);
      ctx.fillStyle = '#ffaa33';
      ctx.fillRect(-11, -14.5, 24, 4);
      // Side antenna & warning beacon
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-12, -drawW * 0.48);
      ctx.lineTo(-16, -drawW * 0.74);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(-16, -drawW * 0.76, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // THE NEW MECH — Extra tech gadgets: Stage 2+ twin shoulder laser turrets, Stage 3+ EMP core, Stage 4 twin rocket pods
    if (mechStage >= 2) {
      for (let side = -1; side <= 1; side += 2) {
        const tx = side * (drawW * 0.44);
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(tx - 6, -drawH * 0.45, 12, 13, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(tx + 4 * side, -drawH * 0.39, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (mechStage >= 3) {
      const empPulse = 0.55 + Math.sin(this.runTimeSec * 7) * 0.45;
      ctx.strokeStyle = `rgba(56, 189, 248, ${empPulse})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 8, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(0, 8, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (mechStage >= 4) {
      for (let side = -1; side <= 1; side += 2) {
        const px = side * (drawW * 0.56);
        ctx.fillStyle = '#475569';
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(px - 7, -drawH * 0.62, 14, 18, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(px, -drawH * 0.57, 2.5, 0, Math.PI * 2);
        ctx.arc(px, -drawH * 0.49, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // BREWSTER — crisp white lab coat with blue lapel, pocket & brass goggles
    if (def.isBrewster) {
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-drawW * 0.42, drawH * 0.02);
      ctx.lineTo(-drawW * 0.46, drawH * 0.42);
      ctx.quadraticCurveTo(0, drawH * 0.49, drawW * 0.46, drawH * 0.42);
      ctx.lineTo(drawW * 0.42, drawH * 0.02);
      ctx.lineTo(drawW * 0.14, drawH * 0.06);
      ctx.lineTo(0, drawH * 0.28);
      ctx.lineTo(-drawW * 0.14, drawH * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Sky-blue tie & coat buttons
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-4, drawH * 0.08);
      ctx.lineTo(4, drawH * 0.08);
      ctx.lineTo(6, drawH * 0.24);
      ctx.lineTo(0, drawH * 0.3);
      ctx.lineTo(-6, drawH * 0.24);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(0, drawH * 0.36, 2.2, 0, Math.PI * 2);
      ctx.fill();
      // Brass lab goggles on forehead
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-drawW * 0.39, -drawH * 0.29, drawW * 0.78, 5);
      for (let gSide = -1; gSide <= 1; gSide += 2) {
        ctx.fillStyle = gSide < 0 ? '#38bdf8' : '#a855f7';
        ctx.strokeStyle = '#f5be41';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(gSide * 9 * bs, -drawH * 0.26, 7 * bs, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.arc(gSide * 9 * bs - 2, -drawH * 0.28, 2 * bs, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 8 SIGNATURE EXPANSION: bespoke character overlays & active ability visual transforms!
    this.drawSignatureCharacterOverlay(ctx, p, def, drawW, drawH, bs);

    // FUEL TECHNICIAN — hazard vest, gas belt & hard-hat visor
    if (def.isFuelTechnician) {
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -drawH * 0.22, drawW * 0.43, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-drawW * 0.4, drawH * 0.14, drawW * 0.8, 7);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-drawW * 0.3, drawH * 0.155, 10, 4);
      ctx.fillRect(drawW * 0.1, drawH * 0.155, 10, 4);
      // Small fuel canister strapped to back
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-drawW * 0.56, -drawH * 0.1, 11, 22, 4);
      ctx.fill();
      ctx.stroke();
    }

    // FOREST BURNER — pressurized twin pyro tanks & ember visor mask
    if (def.isForestBurner) {
      ctx.fillStyle = '#991b1b';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-drawW * 0.58, -drawH * 0.18, 12, 28, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-drawW * 0.55, -drawH * 0.08, 6, 8);
      // Glowing respirator band across lower face
      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.roundRect(-drawW * 0.34, drawH * 0.06, drawW * 0.68, 10, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(-5, drawH * 0.11, 2.8, 0, Math.PI * 2);
      ctx.arc(5, drawH * 0.11, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Fueled / Burning / Double Burning coatings on VS players!
    if ((p.fueledTimer ?? 0) > 0 || (p.burnTimer ?? 0) > 0) {
      ctx.save();
      ctx.translate(p.x, p.y - bob - flyHeight);
      this.drawStatusCoatings(ctx, p.radius * 1.15, (p.fueledTimer ?? 0) > 0, (p.burnTimer ?? 0) > 0, Boolean(p.burnIsDouble), p.slot * 11 + 5);
      ctx.restore();
    }
    if ((p.cursedTimer ?? 0) > 0 || (p.starMarkedTimer ?? 0) > 0 || (p.slaggedTimer ?? 0) > 0 || (p.sporedTimer ?? 0) > 0 || (p.soulBoundTimer ?? 0) > 0) {
      ctx.save();
      ctx.translate(p.x, p.y - bob - flyHeight);
      this.drawRealmStatusCoatings(ctx, p.radius * 1.15, (p.cursedTimer ?? 0) > 0, (p.starMarkedTimer ?? 0) > 0, (p.slaggedTimer ?? 0) > 0, (p.sporedTimer ?? 0) > 0, p.slot * 13 + 7, (p.soulBoundTimer ?? 0) > 0);
      ctx.restore();
    }

    // Right Mechanical Hydraulic Punching Arm — drawn in WORLD space so it smoothly aims 360° toward the nearest enemy!
    if (mechStage >= 1) {
      const aimAng = p.mechRightArmAngle ?? (p.facing >= 0 ? 0 : Math.PI);
      const ext = (p.mechPunchAnim ?? 0) * 34;
      ctx.save();
      ctx.translate(p.x, p.y - bob - flyHeight);
      ctx.rotate(aimAng);

      // Massive armored shoulder pauldron
      ctx.fillStyle = '#5c6670';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(8, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f5be41';
      ctx.beginPath();
      ctx.arc(8, 0, 8, -0.8, 0.8);
      ctx.fill();

      // Articulated hydraulic upper arm & gleaming piston rods
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2.2;
      ctx.fillRect(14, -7, 26 + ext, 4.5);
      ctx.fillRect(14, 2.5, 26 + ext, 4.5);
      ctx.fillStyle = '#798694';
      ctx.beginPath();
      ctx.roundRect(14, -10, 22 + ext * 0.45, 20, 5);
      ctx.fill();
      ctx.stroke();
      // Hazard stripe collar
      ctx.fillStyle = '#d98934';
      ctx.fillRect(28 + ext * 0.45, -10, 6, 20);

      // Oversized Heavy Riveted Pincer Fist (matches The Old Mech boss claw!)
      ctx.fillStyle = '#d98934';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(36 + ext, -18, 22, 36, 7);
      ctx.fill();
      ctx.stroke();
      // Claw fingers + dark gap
      ctx.fillStyle = '#9aa3ad';
      ctx.beginPath();
      ctx.roundRect(52 + ext, -17, 13, 12, 3);
      ctx.roundRect(52 + ext, 5, 13, 12, 3);
      ctx.fill();
      ctx.stroke();
      // Rivets
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(41 + ext, -12, 2.2, 0, Math.PI * 2);
      ctx.arc(41 + ext, 12, 2.2, 0, Math.PI * 2);
      ctx.arc(41 + ext, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (flyHeight > 0) {
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe082';
      ctx.fillText(`SKY ${(p.skyFlightTimer ?? 0).toFixed(1)}s`, p.x, p.y - flyHeight - 36 * bs);
    } else if (this.players.length > 1 && this.phase !== 'TITLE') {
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
      this.drawEquippedWeapon(ctx, p.x + Math.cos(orbitAng) * orbitR, p.y - flyHeight + Math.sin(orbitAng) * orbitR, w, wDef);
    }
    ctx.restore();
  }

  private drawEquippedWeapon(ctx: CanvasRenderingContext2D, x: number, y: number, w: OwnedWeapon, def: (typeof WEAPONS)[number]) {
    ctx.save();
    ctx.translate(x, y);
    // Dynamic per-weapon melee swing / thrust / slam / whip animation!
    let swingRot = 0;
    let surgeX = 0;
    let surgeY = 0;
    let scaleX = 1;
    let scaleY = 1;
    if (w.swingProgress > 0) {
      const u = clamp(1 - w.swingProgress, 0, 1);
      const sd = w.swingDir;
      const smooth = (t: number) => t * t * (3 - 2 * t);
      if (def.id === 'metronome_rapier' || def.id === 'eclipse_dagger') {
        // Snappy draw-back -> explosive fencing/blink thrust -> crisp return
        if (u < 0.16) {
          surgeX = -14 * smooth(u / 0.16);
          swingRot = -0.18 * sd * (u / 0.16);
        } else if (u < 0.42) {
          const p = smooth((u - 0.16) / 0.26);
          surgeX = -14 + 58 * p;
          scaleX = 1 + 0.18 * p;
          swingRot = (-0.18 + 0.34 * p) * sd;
        } else {
          const p = smooth((u - 0.42) / 0.58);
          surgeX = 44 * (1 - p);
          scaleX = 1.18 - 0.18 * p;
          swingRot = 0.16 * sd * (1 - p);
        }
      } else if (def.id === 'piston_crusher') {
        // Hydraulic compress -> brutal pneumatic punch -> rebound
        if (u < 0.18) {
          const p = smooth(u / 0.18);
          surgeX = -16 * p;
          scaleX = 1 - 0.14 * p;
          scaleY = 1 + 0.14 * p;
        } else if (u < 0.4) {
          const p = smooth((u - 0.18) / 0.22);
          surgeX = -16 + 56 * p;
          scaleX = 0.86 + 0.34 * p;
          scaleY = 1.14 - 0.22 * p;
        } else {
          const p = smooth((u - 0.4) / 0.6);
          surgeX = 40 * (1 - p);
          scaleX = 1.2 - 0.2 * p;
          scaleY = 0.92 + 0.08 * p;
        }
      } else if (def.id === 'watermelon_hammer') {
        // Heavy windup rear-back -> crushing slam -> bounce settle
        if (u < 0.22) {
          const p = smooth(u / 0.22);
          swingRot = -1.45 * sd * p;
          surgeX = -8 * p;
          scaleX = 1 + 0.12 * p;
          scaleY = 1 + 0.12 * p;
        } else if (u < 0.52) {
          const p = smooth((u - 0.22) / 0.3);
          swingRot = (-1.45 + 2.7 * p) * sd;
          surgeX = -8 + 38 * Math.sin(p * Math.PI * 0.65);
          scaleX = 1.16;
          scaleY = 1.14;
        } else {
          const p = smooth((u - 0.52) / 0.48);
          const bounce = Math.sin(p * Math.PI * 2) * (1 - p) * 0.16;
          swingRot = (1.25 * (1 - p) + bounce) * sd;
          surgeX = 27 * (1 - p);
          scaleX = 1 + 0.16 * (1 - p);
          scaleY = 1 + 0.14 * (1 - p);
        }
      } else if (def.id === 'thorny_vine' || def.id === 'mycelium_whip') {
        // Elastic whip crack extension
        const env = Math.sin(u * Math.PI);
        swingRot = (-0.95 + 2.05 * smooth(u)) * sd * (1 - u * 0.3);
        surgeX = (def.id === 'mycelium_whip' ? 48 : 42) * env;
        scaleX = 1 + (def.id === 'mycelium_whip' ? 0.62 : 0.55) * env;
      } else if (def.id === 'forge_hammer') {
        // Heavy molten smith overhead slam with ground impact pause!
        const slamT = Math.min(1, u * 1.75);
        const eased = slamT * slamT * slamT;
        swingRot = (-1.65 + 2.45 * eased) * sd;
        surgeX = 24 * Math.sin(Math.min(1, u * 1.45) * Math.PI);
        scaleX = 1 + 0.16 * (1 - u);
        scaleY = 1 + 0.16 * (1 - u);
      } else if (def.id === 'can_of_gasoline') {
        // Pour tilt wobble when nozzle recoils, or heavy bash swing across arc
        const env = Math.sin(u * Math.PI);
        if (w.recoil > 0.6) {
          swingRot = (0.58 + Math.sin(u * 20) * 0.12) * env;
          surgeX = 16 * env;
        } else {
          swingRot = (-1.05 + 2.35 * smooth(u)) * sd * (1 - u * 0.3);
          surgeX = 24 * env;
        }
      } else if (def.kind === 'melee' || def.id === 'turret_wrench') {
        // Wide dynamic blade/scythe/wrench sweep!
        const sweep = def.id === 'void_scythe' || def.id === 'the_scythe' ? 1.82 : 1.48;
        const reach = def.id === 'void_scythe' || def.id === 'the_scythe' ? 32 : 22;
        if (u < 0.15) {
          const p = smooth(u / 0.15);
          swingRot = -sweep * 0.58 * sd * p;
          surgeX = -6 * p;
        } else if (u < 0.5) {
          const p = smooth((u - 0.15) / 0.35);
          swingRot = (-sweep * 0.58 + sweep * 1.56 * p) * sd;
          surgeX = -6 + (reach + 6) * Math.sin(p * Math.PI * 0.68);
          scaleX = 1 + 0.14 * Math.sin(p * Math.PI);
        } else {
          const p = smooth((u - 0.5) / 0.5);
          swingRot = sweep * 0.98 * sd * (1 - p);
          surgeX = reach * 0.85 * (1 - p);
        }
      } else {
        swingRot = (1 - w.swingProgress) * 1.4 * sd;
      }
    }
    ctx.rotate(w.angle + swingRot);
    ctx.translate(surgeX, surgeY);
    ctx.scale(scaleX, scaleY);
    const kick = -w.recoil;
    const rim = TIER_COLORS[w.tier].border;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (def.id === 'deck_of_cards') {
      for (let c = -1; c <= 1; c++) {
        ctx.save();
        ctx.translate(kick, 0);
        ctx.rotate(c * 0.28);
        ctx.fillStyle = c === 0 ? '#fffdf7' : c < 0 ? '#fde68a' : '#ffe4e6';
        ctx.strokeStyle = c === 0 ? '#b91c1c' : '#18181b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-8, -12, 17, 24, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = c === 0 ? '#dc2626' : '#111827';
        ctx.font = '700 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c === 0 ? '♥' : c < 0 ? '♠' : '♦', 0.5, 0.5);
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    if (def.id === 'can_of_gasoline') {
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-10 + kick, -11, 20, 22, 4);
      ctx.fill();
      ctx.stroke();
      // Top carry handle
      ctx.strokeStyle = '#b91c1c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-7 + kick, -11);
      ctx.lineTo(-7 + kick, -15);
      ctx.lineTo(5 + kick, -15);
      ctx.lineTo(5 + kick, -11);
      ctx.stroke();
      // Yellow nozzle spout pointing right
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(8 + kick, -6);
      ctx.lineTo(20 + kick, -10);
      ctx.lineTo(20 + kick, -5);
      ctx.lineTo(10 + kick, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Hazard flame diamond
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(kick, -5);
      ctx.lineTo(5 + kick, 1);
      ctx.lineTo(kick, 6);
      ctx.lineTo(-5 + kick, 1);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    }

    if (def.id === 'flamethrower') {
      const shroud = w.tier === 4 ? '#c026d3' : w.tier === 3 ? '#0ea5e9' : w.tier === 2 ? '#f59e0b' : '#f97316';
      const pilotOuter = w.tier === 4 ? '#e879f9' : w.tier === 3 ? '#38bdf8' : w.tier === 2 ? '#fbbf24' : '#f97316';
      const pilotCore = w.tier >= 3 ? '#ffffff' : '#fef08a';
      // Pressurized fuel canister underneath
      ctx.fillStyle = w.tier === 4 ? '#581c87' : w.tier === 3 ? '#0c4a6e' : '#dc2626';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-10 + kick, 3, 18, 8, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = shroud;
      ctx.fillRect(-6 + kick, 5, 10, 3);
      // Steel barrel & tier-heated cooling shroud
      ctx.fillStyle = w.tier >= 4 ? '#334155' : '#64748b';
      ctx.beginPath();
      ctx.roundRect(-12 + kick, -5, 29, 9, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = shroud;
      ctx.fillRect(-1 + kick, -3.5, 11, 6);
      // Igniter muzzle & live tier-colored pilot flame!
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(16 + kick, -4, 6, 7);
      const pf = 5 + (w.tier - 1) * 2.2 + Math.sin(this.runTimeSec * (26 + w.tier * 4)) * 2.6;
      ctx.fillStyle = pilotOuter;
      ctx.beginPath();
      ctx.moveTo(22 + kick, -3 - (w.tier - 1) * 0.6);
      ctx.lineTo(22 + kick + pf + 4, 0);
      ctx.lineTo(22 + kick, 3 + (w.tier - 1) * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = pilotCore;
      ctx.beginPath();
      ctx.arc(23.5 + kick, 0, 2.2 + (w.tier - 1) * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (this.drawSignatureHeldWeapon(ctx, def, kick, w.tier)) {
      ctx.restore();
      return;
    }

    if (def.isPotion) {
      const liq = def.id === 'healing_potion' ? '#22c55e' : def.id === 'acid_flask' ? '#84cc16' : def.id === 'frost_vial' ? '#0ea5e9' : '#a855f7';
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-3 + kick, -14, 6, 5);
      ctx.strokeRect(-3 + kick, -14, 6, 5);
      ctx.fillStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(kick, 2, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = liq;
      ctx.beginPath();
      ctx.arc(kick, 2, 8.2, -0.25, Math.PI + 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.ellipse(-3.5 + kick, -1.5, 2.2, 4, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (def.id === 'rind_slicer' || def.id === 'eclipse_dagger' || def.id === 'void_scythe') {
      // Detailed bladed melee weapon silhouettes
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-12 + kick, -3.5, 11, 7, 2);
      ctx.fill();
      ctx.stroke();
      if (def.id === 'void_scythe') {
        ctx.fillStyle = '#3b0764';
        ctx.fillRect(-4 + kick, -2.5, 24, 5);
        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.moveTo(14 + kick, -2);
        ctx.quadraticCurveTo(28 + kick, -16, 10 + kick, -22);
        ctx.quadraticCurveTo(20 + kick, -10, 10 + kick, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (def.id === 'rind_slicer') {
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.moveTo(-1 + kick, -6);
        ctx.quadraticCurveTo(20 + kick, -9, 28 + kick, 0);
        ctx.quadraticCurveTo(20 + kick, 9, -1 + kick, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.moveTo(1 + kick, -3);
        ctx.quadraticCurveTo(16 + kick, -4, 21 + kick, 0);
        ctx.quadraticCurveTo(16 + kick, 4, 1 + kick, 3);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = '#9333ea';
        ctx.beginPath();
        ctx.moveTo(kick, -5);
        ctx.lineTo(24 + kick, 0);
        ctx.lineTo(kick, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#f5d0fe';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(3 + kick, 0);
        ctx.lineTo(18 + kick, 0);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (def.id === 'watermelon_hammer' || def.id === 'piston_crusher' || def.id === 'turret_wrench') {
      ctx.fillStyle = def.id === 'watermelon_hammer' ? '#854d0e' : '#64748b';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2;
      ctx.fillRect(-10 + kick, -3, 22, 6);
      ctx.strokeRect(-10 + kick, -3, 22, 6);
      if (def.id === 'watermelon_hammer') {
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.roundRect(10 + kick, -12, 13, 24, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(13 + kick, -8, 7, 16);
      } else if (def.id === 'piston_crusher') {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.roundRect(10 + kick, -11, 14, 22, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(21 + kick, -9, 3, 18);
      } else {
        ctx.fillStyle = '#2dd4bf';
        ctx.beginPath();
        ctx.arc(14 + kick, 0, 9, 0.55, Math.PI * 2 - 0.55);
        ctx.lineTo(14 + kick, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (def.id === 'thorny_vine') {
      ctx.fillStyle = '#5c3a21';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-12 + kick, -3.5, 11, 7, 2);
      ctx.fill();
      ctx.stroke();
      const wave = w.swingProgress > 0 ? Math.sin(w.swingProgress * Math.PI * 3) * 5 : Math.sin(this.runTimeSec * 3) * 1.8;
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-2 + kick, 0);
      ctx.bezierCurveTo(10 + kick, -8 + wave, 22 + kick, 8 - wave, 34 + kick, wave * 0.4);
      ctx.stroke();
      ctx.strokeStyle = '#3fae63';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-2 + kick, 0);
      ctx.bezierCurveTo(10 + kick, -8 + wave, 22 + kick, 8 - wave, 34 + kick, wave * 0.4);
      ctx.stroke();
      // Thorns & bright leaf tip
      ctx.fillStyle = '#9cf075';
      for (const [tx, ty] of [[9 + kick, -4 + wave * 0.5], [19 + kick, 4 - wave * 0.5], [27 + kick, -2 + wave * 0.3]]) {
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + 3, ty - 5);
        ctx.lineTo(tx + 5, ty + 1);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#84cc16';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(32 + kick, wave * 0.4 - 4);
      ctx.lineTo(42 + kick, wave * 0.4);
      ctx.lineTo(32 + kick, wave * 0.4 + 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (def.id === 'volleyball') {
      ctx.fillStyle = '#fff5f9';
      ctx.strokeStyle = '#47152e';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(kick, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#ff6eab';
      ctx.beginPath();
      ctx.arc(-4 + kick, 0, 8, -0.9, 0.9);
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-7 + kick, -4);
      ctx.quadraticCurveTo(kick, 0, 7 + kick, 4);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (def.id === 'sawblade_yoyo' || def.id === 'magma_ring') {
      ctx.fillStyle = def.id === 'magma_ring' ? '#ea580c' : '#cbd5e1';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12 + this.runTimeSec * 4;
        const rr = i % 2 === 0 ? 11 : 7;
        if (i === 0) ctx.moveTo(kick + Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.lineTo(kick + Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = def.id === 'magma_ring' ? '#fef08a' : '#ef4444';
      ctx.beginPath();
      ctx.arc(kick, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Detailed ranged / magic weapon silhouettes
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 2;
    if (def.kind === 'ranged') {
      // Stock / grip
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.roundRect(-13 + kick, -2, 10, 7, 2);
      ctx.fill();
      ctx.stroke();
      // Receiver colored by weapon accent / tier
      ctx.fillStyle = def.color;
      ctx.beginPath();
      ctx.roundRect(-6 + kick, -5.5, 22, 10, 3);
      ctx.fill();
      ctx.stroke();
      // Barrel & muzzle ring
      ctx.fillStyle = '#334155';
      ctx.fillRect(14 + kick, -3.2, 11, 6.4);
      ctx.strokeRect(14 + kick, -3.2, 11, 6.4);
      ctx.fillStyle = rim;
      ctx.fillRect(22 + kick, -4, 3, 8);
      // Glowing scope/core accent
      ctx.fillStyle = def.accent;
      ctx.beginPath();
      ctx.arc(5 + kick, -5.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Ornate melee/wand/gadget fallback
      ctx.fillStyle = def.color;
      ctx.beginPath();
      ctx.roundRect(-10 + kick, -5, 26, 10, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = rim;
      ctx.fillRect(-3 + kick, -7, 4, 14);
      ctx.fillStyle = def.accent;
      ctx.beginPath();
      ctx.arc(12 + kick, 0, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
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
    // Skull of the Undead visual WITHER: visibly shrink and pulse sickly emerald haze
    const witherAmt = e.witherTimer && e.witherTimer > 0 ? clamp(e.witherAmount ?? 0.25, 0, 1) : 0;
    if (witherAmt > 0) {
      const shrink = 1 - Math.min(0.2, witherAmt * 0.19);
      ctx.scale(shrink, shrink);
    }
    // Boss Phase II / III Visible Danger Auras & Afterimages!
    if (e.kind === 'boss' && (e.bossPhase ?? 1) >= 2) {
      const bp = e.bossPhase ?? 1;
      const pulse = 1 + Math.sin(this.runTimeSec * (bp === 3 ? 13 : 8)) * 0.08;
      // Draw trailing afterimages in world-relative offset
      if (e.bossAfterimages) {
        for (const img of e.bossAfterimages) {
          ctx.save();
          ctx.translate(img.x - e.x, img.y - e.y);
          ctx.globalAlpha = img.alpha * 0.55;
          ctx.fillStyle = bp === 3 ? '#ff2a5f' : '#ff9d2e';
          ctx.beginPath();
          ctx.arc(0, 0, e.radius * 0.94, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.save();
      ctx.strokeStyle = bp === 3 ? '#ff2a5f' : '#ffaa33';
      ctx.lineWidth = bp === 3 ? 6 : 4;
      ctx.globalAlpha = bp === 3 ? 0.85 : 0.6;
      ctx.beginPath();
      ctx.arc(0, 0, (e.radius + 14) * pulse, 0, Math.PI * 2);
      ctx.stroke();
      if (bp === 3) {
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 10]);
        ctx.beginPath();
        ctx.arc(0, 0, (e.radius + 26) * pulse, this.runTimeSec * 3.5, this.runTimeSec * 3.5 + Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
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

    const isGlassEnemy =
      e.kind === 'shard_imp' ||
      e.kind === 'prism_stalker' ||
      e.kind === 'mirror_orb' ||
      e.kind === 'glass_brute' ||
      e.kind === 'splitter_pane' ||
      e.kind === 'mini_shard' ||
      (e.kind === 'boss' && this.lobby.mode === 'mirror_arena');

    if (isGlassEnemy) {
      this.drawDetailedGlassEnemy(ctx, e, isFlash, isChill);
      ctx.restore();
      return;
    }

    if (e.kind === 'boss' && (e.bossArchetypeId === 'king_blobfish' || (!e.bossArchetypeId && this.lobby.mode === 'blob_madness'))) {
      this.drawDetailedBlobfish(ctx, e, isFlash, isChill);
      ctx.restore();
      return;
    }

    if (e.kind === 'boss' && (e.bossArchetypeId === 'prism_sovereign' || (!e.bossArchetypeId && this.lobby.mode === 'mirror_arena'))) {
      this.drawDetailedGlassEnemy(ctx, e, isFlash, isChill);
      ctx.restore();
      return;
    }

    if (e.kind === 'boss' && (e.bossArchetypeId === 'old_mech' || (!e.bossArchetypeId && this.lobby.mode === 'junkyard'))) {
      this.drawOldMechBoss(ctx, e, isFlash);
      ctx.restore();
      return;
    }

    if (e.kind === 'boss' && (e.bossArchetypeId === 'big_al' || (!e.bossArchetypeId && this.lobby.mode === 'gym'))) {
      this.drawBigAlBoss(ctx, e, isFlash);
      ctx.restore();
      return;
    }

    if (e.kind === 'boss' && (e.bossArchetypeId === 'lord_sepulcher' || (!e.bossArchetypeId && this.lobby.mode === 'graveyard'))) {
      this.drawLordSepulcherBoss(ctx, e, isFlash);
      if ((e.fueledTimer ?? 0) > 0 || e.burnTimer > 0) this.drawStatusCoatings(ctx, e.radius, (e.fueledTimer ?? 0) > 0, e.burnTimer > 0, Boolean(e.burnIsDouble), e.id);
      if ((e.cursedTimer ?? 0) > 0 || (e.starMarkedTimer ?? 0) > 0 || (e.slaggedTimer ?? 0) > 0 || (e.sporedTimer ?? 0) > 0 || (e.soulBoundTimer ?? 0) > 0) {
        this.drawRealmStatusCoatings(ctx, e.radius, (e.cursedTimer ?? 0) > 0, (e.starMarkedTimer ?? 0) > 0, (e.slaggedTimer ?? 0) > 0, (e.sporedTimer ?? 0) > 0, e.id, (e.soulBoundTimer ?? 0) > 0);
      }
      if (witherAmt > 0) {
        ctx.fillStyle = `rgba(38, 120, 82, ${0.18 + witherAmt * 0.28})`;
        ctx.beginPath(); ctx.arc(0, 0, e.radius * 0.96, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (e.kind === 'boss' && e.bossArchetypeId === 'chrono_rind') {
      this.drawChronoOrSovereignBoss(ctx, e, isFlash, true);
      if ((e.fueledTimer ?? 0) > 0 || e.burnTimer > 0) this.drawStatusCoatings(ctx, e.radius, (e.fueledTimer ?? 0) > 0, e.burnTimer > 0, Boolean(e.burnIsDouble), e.id);
      ctx.restore();
      return;
    }

    if (e.kind === 'boss' && e.bossArchetypeId) {
      this.drawDangerBossArchetype(ctx, e, isFlash);
      if ((e.fueledTimer ?? 0) > 0 || e.burnTimer > 0) this.drawStatusCoatings(ctx, e.radius, (e.fueledTimer ?? 0) > 0, e.burnTimer > 0, Boolean(e.burnIsDouble), e.id);
      ctx.restore();
      return;
    }

    const isJunkEnemy =
      e.kind === 'sawgear' ||
      e.kind === 'microwave_zapper' ||
      e.kind === 'vacuum_pulser' ||
      e.kind === 'battery_bomb' ||
      e.kind === 'scrap_golem';

    if (isJunkEnemy) {
      this.drawDetailedJunkyardEnemy(ctx, e, isFlash, isChill);
      ctx.restore();
      return;
    }

    const isGymEnemy =
      e.kind === 'dumbbell_brute' ||
      e.kind === 'kettlebell_hopper' ||
      e.kind === 'protein_slime' ||
      e.kind === 'treadmill_sprinter' ||
      e.kind === 'yoga_ball_bouncer';

    if (isGymEnemy) {
      this.drawDetailedGymEnemy(ctx, e, isFlash, isChill);
      ctx.restore();
      return;
    }

    const bodyColorMap: Partial<Record<EnemyKind, string>> = {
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
      elite: '#d94862',
      boss: this.danger >= 4 ? '#6e1940' : this.danger >= 2 ? '#a63329' : '#c93c54',
    };

    const r = e.radius;
    const baseFill = isFlash ? '#ffffff' : isChill ? '#7ce2ff' : (bodyColorMap[e.kind] ?? '#7a8a99');
    const wob = Math.sin(e.wobble);

    // Detailed custom silhouettes for every standard & Danger-level enemy!
    ctx.save();
    ctx.strokeStyle = '#181a1c';
    ctx.lineWidth = e.kind === 'boss' ? 4 : 2.5;
    if (e.kind === 'wasp' || e.kind === 'sniper_firefly') {
      // Fluttering translucent wings
      ctx.fillStyle = 'rgba(225,245,255,0.72)';
      const wf = Math.sin(e.wobble * 2.2) * 0.4;
      ctx.save(); ctx.rotate(-0.4 + wf); ctx.beginPath(); ctx.ellipse(-r * 0.7, -r * 0.3, r * 0.7, r * 0.28, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.rotate(0.4 - wf); ctx.beginPath(); ctx.ellipse(r * 0.7, -r * 0.3, r * 0.7, r * 0.28, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.fillStyle = baseFill;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.72, r * 0.95, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1f1b16';
      ctx.fillRect(-r * 0.62, -2, r * 1.24, 4);
      ctx.fillRect(-r * 0.52, 6, r * 1.04, 4);
    } else if (e.kind === 'sprout' || e.kind === 'mini_sprout' || e.kind === 'bramble_runner') {
      // Leafy crest + textured bulb body + little stub feet
      ctx.fillStyle = isFlash ? '#fff' : '#3e7328';
      ctx.beginPath(); ctx.ellipse(-6, -r - 2 + wob, 8, 4.5, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(6, -r - 2 - wob, 8, 4.5, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = baseFill;
      ctx.beginPath(); ctx.ellipse(0, 1, r * 0.95, r * 0.88, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (e.kind === 'bramble_runner') {
        ctx.fillStyle = '#2d4a22';
        for (let t = 0; t < 6; t++) {
          const a = (Math.PI * 2 * t) / 6 + e.wobble * 0.08;
          ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75);
          ctx.lineTo(Math.cos(a) * (r + 6), Math.sin(a) * (r + 6));
          ctx.lineTo(Math.cos(a + 0.25) * r * 0.75, Math.sin(a + 0.25) * r * 0.75);
          ctx.fill();
        }
      }
    } else if (e.kind === 'acorn' || e.kind === 'shield_chestnut') {
      // Armored nut body + cross-hatched cap
      ctx.fillStyle = baseFill;
      ctx.beginPath(); ctx.moveTo(-r * 0.85, -r * 0.1); ctx.quadraticCurveTo(0, r * 1.25, r * 0.85, -r * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isFlash ? '#fff' : '#4d321c';
      ctx.beginPath(); ctx.ellipse(0, -r * 0.2, r * 1.02, r * 0.52, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (e.kind === 'healer_mushroom') {
      // Spotted mushroom cap + cream stem
      ctx.fillStyle = isFlash ? '#fff' : '#f2e8cf';
      ctx.beginPath(); ctx.roundRect(-r * 0.45, -2, r * 0.9, r * 0.85, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = baseFill;
      ctx.beginPath(); ctx.ellipse(0, -3, r * 1.08, r * 0.65, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-r * 0.42, -r * 0.34, 3.5, 0, Math.PI * 2); ctx.arc(r * 0.36, -r * 0.42, 3, 0, Math.PI * 2); ctx.fill();
    } else if (e.kind === 'ember_beetle') {
      // Glowing carapace shell + twin horns
      ctx.fillStyle = '#331511';
      ctx.beginPath(); ctx.moveTo(-7, -r * 0.6); ctx.lineTo(-13, -r - 8); ctx.lineTo(-2, -r * 0.8); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(7, -r * 0.6); ctx.lineTo(13, -r - 8); ctx.lineTo(2, -r * 0.8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = baseFill;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.04, r * 0.86, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-r * 0.65, 0); ctx.lineTo(r * 0.65, 0); ctx.stroke();
    } else if (e.kind === 'arc_wisp') {
      // Crackling crystal diamond core with orbiting sparks
      ctx.rotate(this.runTimeSec * 1.6);
      ctx.fillStyle = baseFill;
      ctx.beginPath(); ctx.moveTo(0, -r * 1.15); ctx.lineTo(r * 0.85, 0); ctx.lineTo(0, r * 1.15); ctx.lineTo(-r * 0.85, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2); ctx.fill();
    } else if (e.kind === 'shadow_stalker' || e.kind === 'void_sovereign') {
      // Hooded spectral cloak with ragged hem & glowing eyes
      ctx.fillStyle = baseFill;
      ctx.beginPath(); ctx.moveTo(0, -r * 1.15); ctx.quadraticCurveTo(r * 1.15, -r * 0.2, r * 0.9, r * 0.9);
      ctx.lineTo(r * 0.35, r * 0.55); ctx.lineTo(0, r * 0.95); ctx.lineTo(-r * 0.35, r * 0.55); ctx.lineTo(-r * 0.9, r * 0.9);
      ctx.quadraticCurveTo(-r * 1.15, -r * 0.2, 0, -r * 1.15); ctx.fill(); ctx.stroke();
    } else if (e.kind === 'charger' || e.kind === 'elite') {
      // Armored ram with sweeping horns
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.55); ctx.lineTo(-r * 1.1, -r * 1.05); ctx.lineTo(-r * 0.2, -r * 0.85); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r * 0.5, -r * 0.55); ctx.lineTo(r * 1.1, -r * 1.05); ctx.lineTo(r * 0.2, -r * 0.85); ctx.fill(); ctx.stroke();
      ctx.fillStyle = baseFill;
      ctx.beginPath(); ctx.roundRect(-r * 0.95, -r * 0.82, r * 1.9, r * 1.64, r * 0.55); ctx.fill(); ctx.stroke();
    } else if (e.kind === 'spitter' || e.kind === 'splitter_pod') {
      // Bulging organic sac with flared nozzle/bumps
      ctx.fillStyle = baseFill;
      ctx.beginPath();
      for (let k = 0; k < 12; k++) {
        const a = (Math.PI * 2 * k) / 12;
        const rr = r * (k % 2 === 0 ? 1.06 : 0.86);
        if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      // Slime melon / boss fallback: detailed layered body with armor plates
      ctx.fillStyle = baseFill;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (e.kind === 'slime_melon') {
        ctx.strokeStyle = '#1f5e3b'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.68, -1, 1); ctx.stroke();
      }
    }
    ctx.restore();

    // Boss crown + armored pauldrons
    if (e.kind === 'boss') {
      ctx.fillStyle = '#f5be41';
      ctx.strokeStyle = '#1b1d18';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-26, -e.radius + 8);
      ctx.lineTo(-18, -e.radius - 24);
      ctx.lineTo(0, -e.radius - 8);
      ctx.lineTo(18, -e.radius - 24);
      ctx.lineTo(26, -e.radius + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Highlight + Eyes
    if (!isFlash) {
      ctx.fillStyle = 'rgba(255,255,255,0.24)';
      ctx.beginPath();
      ctx.ellipse(-e.radius * 0.28, -e.radius * 0.3, e.radius * 0.28, e.radius * 0.16, -0.4, 0, Math.PI * 2);
      ctx.fill();

      const lookX = Math.cos(e.facingAngle) * (e.radius * 0.22);
      const lookY = Math.sin(e.facingAngle) * (e.radius * 0.14);
      ctx.fillStyle = e.kind === 'boss' || e.kind === 'shadow_stalker' || e.kind === 'void_sovereign' ? '#ffe082' : '#181a1c';
      ctx.beginPath();
      ctx.arc(lookX - e.radius * 0.24, lookY - 2, Math.max(2.3, e.radius * 0.14), 0, Math.PI * 2);
      ctx.arc(lookX + e.radius * 0.24, lookY - 2, Math.max(2.3, e.radius * 0.14), 0, Math.PI * 2);
      ctx.fill();
    }

    // Fueled / Burning / Double Burning detailed visual coatings on enemies & bosses!
    if ((e.fueledTimer ?? 0) > 0 || e.burnTimer > 0) {
      this.drawStatusCoatings(ctx, e.radius, (e.fueledTimer ?? 0) > 0, e.burnTimer > 0, Boolean(e.burnIsDouble), e.id);
    }
    if ((e.cursedTimer ?? 0) > 0 || (e.starMarkedTimer ?? 0) > 0 || (e.slaggedTimer ?? 0) > 0 || (e.sporedTimer ?? 0) > 0 || (e.soulBoundTimer ?? 0) > 0) {
      this.drawRealmStatusCoatings(ctx, e.radius, (e.cursedTimer ?? 0) > 0, (e.starMarkedTimer ?? 0) > 0, (e.slaggedTimer ?? 0) > 0, (e.sporedTimer ?? 0) > 0, e.id, (e.soulBoundTimer ?? 0) > 0);
    }

    // Skull of the Undead visual Wither tint & decaying jade cracks
    if (witherAmt > 0 && !isFlash) {
      ctx.save();
      ctx.fillStyle = `rgba(32, 92, 62, ${0.22 + witherAmt * 0.34})`;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius * 0.98, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(156, 246, 217, ${0.35 + witherAmt * 0.45})`;
      ctx.lineWidth = 1.6;
      for (let k = 0; k < 3; k++) {
        const ca = k * 2.1 + e.id * 0.7;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ca) * e.radius * 0.15, Math.sin(ca) * e.radius * 0.15);
        ctx.lineTo(Math.cos(ca + 0.3) * e.radius * 0.55, Math.sin(ca + 0.3) * e.radius * 0.55);
        ctx.lineTo(Math.cos(ca - 0.18) * e.radius * 0.85, Math.sin(ca - 0.18) * e.radius * 0.85);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Confused ? indicator!
    if ((e.confusedTimer ?? 0) > 0) {
      ctx.font = '900 16px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#14171a';
      ctx.lineWidth = 3;
      const qx = Math.sin(this.runTimeSec * 8 + e.id) * 5;
      ctx.strokeText('?', qx, -e.radius - 10);
      ctx.fillStyle = '#f472b6';
      ctx.fillText('?', qx, -e.radius - 10);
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

  // HIGHLY DETAILED FACETED GLASS CREATURES & BOSS: THE PRISM SOVEREIGN
  private drawDetailedGlassEnemy(
    ctx: CanvasRenderingContext2D,
    e: Enemy,
    isFlash: boolean,
    isChill: boolean
  ) {
    const r = e.radius;
    const isBoss = e.kind === 'boss';
    const shimmer = Math.sin(this.runTimeSec * 4 + e.id) * 0.12;
    ctx.rotate(isBoss ? Math.sin(this.runTimeSec * 1.4) * 0.08 : e.kind === 'mirror_orb' ? this.runTimeSec * 0.8 : 0);

    const g = ctx.createLinearGradient(-r, -r, r, r);
    if (isFlash) {
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, '#d9faff');
    } else if (isChill) {
      g.addColorStop(0, '#e0faff');
      g.addColorStop(1, '#3ab5e8');
    } else if (isBoss) {
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.35, '#8cf5ff');
      g.addColorStop(0.7, '#d19cff');
      g.addColorStop(1, '#5ca8ff');
    } else {
      g.addColorStop(0, '#ebfcff');
      g.addColorStop(0.5, e.kind === 'prism_stalker' ? '#b38cff' : '#73e2ff');
      g.addColorStop(1, '#2b6b94');
    }

    // Orbiting glass shard halo on Boss & Mirror Orb
    if (isBoss || e.kind === 'mirror_orb') {
      const n = isBoss ? 6 : 3;
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + this.runTimeSec * (isBoss ? 1.5 : 2.1);
        const sr = r * (isBoss ? 1.38 : 1.32);
        ctx.fillStyle = isFlash ? '#fff' : i % 2 === 0 ? '#b8f6ff' : '#e0b8ff';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (sr + 10), Math.sin(a) * (sr + 10));
        ctx.lineTo(Math.cos(a + 0.14) * (sr - 6), Math.sin(a + 0.14) * (sr - 6));
        ctx.lineTo(Math.cos(a - 0.14) * (sr - 6), Math.sin(a - 0.14) * (sr - 6));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    ctx.fillStyle = g;
    ctx.strokeStyle = '#e8fbff';
    ctx.lineWidth = isBoss ? 3.8 : 2.2;
    ctx.beginPath();
    if (e.kind === 'glass_brute') {
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8 + Math.PI / 8;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
    } else if (e.kind === 'shard_imp' || e.kind === 'mini_shard') {
      ctx.moveTo(r * 1.1, 0);
      ctx.lineTo(-r * 0.4, -r * 0.85);
      ctx.lineTo(-r * 0.9, 0);
      ctx.lineTo(-r * 0.4, r * 0.85);
    } else {
      const sides = isBoss ? 6 : 5;
      for (let i = 0; i < sides; i++) {
        const a = (Math.PI * 2 * i) / sides - Math.PI / 2;
        const rad = isBoss && i % 2 === 0 ? r * 1.15 : r * 0.96;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner prism facet lines & sparkling specular sheen
    ctx.strokeStyle = `rgba(255,255,255,${0.55 + shimmer})`;
    ctx.lineWidth = isBoss ? 2.5 : 1.4;
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.45);
    ctx.lineTo(r * 0.25, r * 0.15);
    ctx.lineTo(r * 0.65, -r * 0.3);
    ctx.moveTo(0, -r * 0.82);
    ctx.lineTo(r * 0.25, r * 0.15);
    ctx.stroke();

    // Glowing prism eye core
    if (!isFlash) {
      ctx.fillStyle = isBoss ? '#ff6eff' : '#1b2c47';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(3, r * 0.22), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-r * 0.06, -r * 0.06, Math.max(1.5, r * 0.09), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // HIGHLY DETAILED JUNKYARD GEAR & ELECTRONIC ENEMIES
  private drawDetailedJunkyardEnemy(
    ctx: CanvasRenderingContext2D,
    e: Enemy,
    isFlash: boolean,
    isChill: boolean
  ) {
    const r = e.radius;
    if (e.kind === 'sawgear') {
      ctx.rotate(this.runTimeSec * 6.5 + e.id);
      this.drawGearShape(ctx, 0, 0, r * 1.15, 10, isFlash ? '#fff' : isChill ? '#7ce2ff' : '#9ca5ad', '#2b241f');
      ctx.fillStyle = '#f46868';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'microwave_zapper') {
      ctx.fillStyle = isFlash ? '#fff' : isChill ? '#7ce2ff' : '#d1cec2';
      ctx.strokeStyle = '#241c17';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-r * 1.1, -r * 0.78, r * 2.2, r * 1.56, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#223338';
      ctx.fillRect(-r * 0.85, -r * 0.55, r * 1.2, r * 1.1);
      ctx.fillStyle = e.attackCooldown < 0.7 ? '#ffe066' : 'rgba(255,200,70,0.35)';
      ctx.fillRect(-r * 0.72, -r * 0.42, r * 0.94, r * 0.84);
      ctx.fillStyle = '#444b52';
      ctx.fillRect(r * 0.5, -r * 0.52, r * 0.42, r * 0.45);
      ctx.fillStyle = '#f46868';
      ctx.beginPath();
      ctx.arc(r * 0.7, r * 0.32, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'vacuum_pulser') {
      ctx.rotate(e.facingAngle);
      ctx.fillStyle = isFlash ? '#fff' : isChill ? '#7ce2ff' : '#c9493b';
      ctx.strokeStyle = '#241c17';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(-r * 0.15, 0, r * 0.92, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Vacuum nozzle mouth
      ctx.fillStyle = '#454c54';
      ctx.fillRect(r * 0.55, -r * 0.48, r * 0.55, r * 0.96);
      ctx.strokeRect(r * 0.55, -r * 0.48, r * 0.55, r * 0.96);
      ctx.fillStyle = '#88d6ff';
      ctx.beginPath();
      ctx.arc(-r * 0.25, 0, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'battery_bomb') {
      const pulse = 1 + Math.sin(this.runTimeSec * 14 + e.id) * 0.08;
      ctx.scale(pulse, pulse);
      ctx.fillStyle = isFlash ? '#fff' : '#d99124';
      ctx.strokeStyle = '#1f1912';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-r * 0.65, -r * 0.95, r * 1.3, r * 1.9, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#26292e';
      ctx.fillRect(-r * 0.65, -r * 0.15, r * 1.3, r * 1.1);
      ctx.fillStyle = '#c4cfd9';
      ctx.fillRect(-r * 0.3, -r * 1.18, r * 0.6, r * 0.24);
      ctx.fillStyle = '#ffe066';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('+', 0, -r * 0.36);
    } else {
      // Scrap Golem — riveted steel box with gear shoulders!
      this.drawGearShape(ctx, -r * 0.85, -r * 0.35, r * 0.5, 6, '#755438', '#241a12');
      this.drawGearShape(ctx, r * 0.85, -r * 0.35, r * 0.5, 6, '#755438', '#241a12');
      ctx.fillStyle = isFlash ? '#fff' : isChill ? '#7ce2ff' : '#736c66';
      ctx.strokeStyle = '#241c17';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-r * 0.85, -r * 0.85, r * 1.7, r * 1.7, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff9824';
      ctx.fillRect(-r * 0.48, -r * 0.3, r * 0.96, r * 0.32);
    }
  }

  // TOWERING BOSS: THE OLD MECH (2 Legs, Missile Left Arm, Grabber Right Arm, Melon Cat Pilot inside Glass Dome!)
  private drawOldMechBoss(ctx: CanvasRenderingContext2D, e: Enemy, isFlash: boolean) {
    const r = e.radius;
    const jumpH = e.bossJumpHeight ?? 0;
    const stride = jumpH > 2 ? 0 : Math.sin(e.wobble * 0.7) * 10;

    // Expanded ground landing shadow when rocket-jumping skyward
    if (jumpH > 2) {
      ctx.fillStyle = 'rgba(255,92,114,0.28)';
      ctx.strokeStyle = '#ff8243';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 48, r * 1.35, r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.translate(0, -jumpH);

    // Twin Heavy Mechanical Legs
    ctx.fillStyle = isFlash ? '#fff' : '#4a4e54';
    ctx.strokeStyle = '#1b1714';
    ctx.lineWidth = 4;
    // Left leg
    ctx.beginPath();
    ctx.roundRect(-42, 28 + stride * 0.5, 28, 48, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b87638';
    ctx.fillRect(-46, 68 + stride * 0.5, 36, 12);
    ctx.strokeRect(-46, 68 + stride * 0.5, 36, 12);
    // Right leg
    ctx.fillStyle = isFlash ? '#fff' : '#4a4e54';
    ctx.beginPath();
    ctx.roundRect(14, 28 - stride * 0.5, 28, 48, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b87638';
    ctx.fillRect(10, 68 - stride * 0.5, 36, 12);
    ctx.strokeRect(10, 68 - stride * 0.5, 36, 12);

    // Rocket booster flames when airborne
    if (jumpH > 5) {
      ctx.fillStyle = '#ff6b24';
      ctx.beginPath();
      ctx.moveTo(-40, 80); ctx.lineTo(-28, 124 + Math.random() * 14); ctx.lineTo(-16, 80);
      ctx.moveTo(16, 80); ctx.lineTo(28, 124 + Math.random() * 14); ctx.lineTo(40, 80);
      ctx.fill();
    }

    // Main Armored Torso Chassis
    const torsoGrad = ctx.createLinearGradient(-56, -42, 56, 42);
    torsoGrad.addColorStop(0, isFlash ? '#ffffff' : '#857d75');
    torsoGrad.addColorStop(0.5, isFlash ? '#ffffff' : '#5e5650');
    torsoGrad.addColorStop(1, isFlash ? '#ffffff' : '#3a3430');
    ctx.fillStyle = torsoGrad;
    ctx.strokeStyle = '#1b1714';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.roundRect(-54, -36, 108, 76, 14);
    ctx.fill();
    ctx.stroke();

    // Industrial Shoulder Gears & Hazard Stripes
    this.drawGearShape(ctx, -56, -24, 20, 8, '#a67238', '#1b1714');
    this.drawGearShape(ctx, 56, -24, 20, 8, '#a67238', '#1b1714');
    ctx.fillStyle = '#f5be41';
    ctx.fillRect(-38, 18, 76, 10);
    ctx.fillStyle = '#241e19';
    for (let sx = -36; sx < 36; sx += 16) ctx.fillRect(sx, 18, 7, 10);

    // Chest Reactor Core
    ctx.fillStyle = '#ff9824';
    ctx.strokeStyle = '#241c17';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -2, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff199';
    ctx.beginPath();
    ctx.arc(0, -2, 8, 0, Math.PI * 2);
    ctx.fill();

    // LEFT ARM: Heavy Missile Launcher Pod
    ctx.fillStyle = isFlash ? '#fff' : '#6b727a';
    ctx.strokeStyle = '#1b1714';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-96, -22, 42, 46, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1f2328';
    const tubes = [[-84, -8], [-68, -8], [-84, 10], [-68, 10]];
    for (const [tx, ty] of tubes) {
      ctx.beginPath();
      ctx.arc(tx, ty, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff5c72';
      ctx.beginPath();
      ctx.arc(tx, ty, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1f2328';
    }

    // RIGHT ARM: Massive Hydraulic Grabber Claw Arm
    const armExt = (e.bossArmRecoil ?? 0) * 28;
    ctx.fillStyle = isFlash ? '#fff' : '#9aa3ad';
    ctx.strokeStyle = '#1b1714';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(54, -14, 34 + armExt, 20, 6);
    ctx.fill();
    ctx.stroke();
    // Pincer Claw
    ctx.fillStyle = '#d98934';
    ctx.beginPath();
    ctx.roundRect(82 + armExt, -24, 24, 40, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1b1714';
    ctx.fillRect(94 + armExt, -10, 14, 12);

    // HEAD: Translucent Glass Dome with Regular MELON CAT PILOT inside!
    ctx.fillStyle = '#2d3b42';
    ctx.strokeStyle = '#1b1714';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -56, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (this.playerImgLoaded && this.playerImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, -56, 29, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(this.playerImg, -26, -84, 52, 56);
      ctx.restore();
    } else {
      ctx.fillStyle = '#5eb844';
      ctx.beginPath();
      ctx.arc(0, -56, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glass dome glossy reflection overlay
    ctx.fillStyle = 'rgba(180,245,255,0.22)';
    ctx.strokeStyle = '#b5f0ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -56, 31, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.beginPath();
    ctx.ellipse(-11, -70, 9, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawDetailedGymEnemy(ctx: CanvasRenderingContext2D, e: Enemy, isFlash: boolean, isChill: boolean) {
    const r = e.radius;
    const t = this.runTimeSec;
    const bob = Math.sin(t * 7 + e.wobble) * 3;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.6;

    if (e.kind === 'dumbbell_brute') {
      // Heavy muscular brute hoisting a giant iron dumbbell overhead!
      ctx.fillStyle = isFlash ? '#fff' : isChill ? '#67e8f9' : '#b91c1c';
      ctx.beginPath();
      ctx.roundRect(-r * 0.72, -r * 0.52 + bob * 0.5, r * 1.44, r * 1.15, 10);
      ctx.fill();
      ctx.stroke();
      // Tight gym tank logo stripe
      ctx.fillStyle = '#fef2f2';
      ctx.fillRect(-r * 0.36, -r * 0.1 + bob * 0.5, r * 0.72, 6);
      // Giant muscular arms gripping iron barbell
      ctx.fillStyle = isFlash ? '#fff' : '#f1c27d';
      ctx.beginPath();
      ctx.ellipse(-r * 0.85, -r * 0.15, r * 0.36, r * 0.52, 0.2, 0, Math.PI * 2);
      ctx.ellipse(r * 0.85, -r * 0.15, r * 0.36, r * 0.52, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Overhead barbell with plates
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-r * 1.18, -r * 0.88 + bob, r * 2.36, 7);
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(-r * 1.24, -r * 1.16 + bob, 11, r * 0.62, 3);
      ctx.roundRect(r * 1.12, -r * 1.16 + bob, 11, r * 0.62, 3);
      ctx.fill();
      ctx.stroke();
      // Angry eyes + sweatband
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-r * 0.55, -r * 0.42 + bob * 0.5, r * 1.1, 6);
      ctx.fillStyle = '#fff';
      ctx.fillRect(-r * 0.3, -r * 0.24 + bob * 0.5, 6, 5);
      ctx.fillRect(r * 0.16, -r * 0.24 + bob * 0.5, 6, 5);
    } else if (e.kind === 'kettlebell_hopper') {
      // Bouncing cast-iron kettlebell monster with top grip handle
      const hop = Math.abs(Math.sin(t * 6.5 + e.wobble)) * 8;
      ctx.translate(0, -hop);
      // Curved iron grip handle
      ctx.strokeStyle = isFlash ? '#fff' : '#334155';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.arc(0, -r * 0.68, r * 0.54, Math.PI, 0);
      ctx.stroke();
      // Heavy iron sphere body
      ctx.fillStyle = isFlash ? '#fff' : isChill ? '#38bdf8' : '#1e293b';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Red "40KG" band + glowing eyes
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, r * 0.28, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(-6, -4, 4, 0, Math.PI * 2);
      ctx.arc(6, -4, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'protein_slime') {
      // Glossy protein shaker / powder tub oozing neon shake
      ctx.fillStyle = isFlash ? '#fff' : isChill ? '#9cf2ff' : '#ec4899';
      ctx.beginPath();
      ctx.roundRect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44, 8);
      ctx.fill();
      ctx.stroke();
      // Screw-on shaker lid
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-r * 0.8, -r * 0.95, r * 1.6, 12, 4);
      ctx.fill();
      // Label stripe & bubbling protein foam
      ctx.fillStyle = '#fdf2f8';
      ctx.fillRect(-r * 0.62, -r * 0.16, r * 1.24, r * 0.48);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-6, 2, 3.2, 0, Math.PI * 2);
      ctx.arc(6, 2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath();
      ctx.arc(-r * 0.3, -r * 0.52 + bob * 0.4, 5, 0, Math.PI * 2);
      ctx.arc(r * 0.32, -r * 0.42 - bob * 0.4, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'treadmill_sprinter') {
      // Fast runner riding mini rollers with glowing speed visor
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(-r * 0.95, r * 0.32, r * 1.9, 10, 5);
      ctx.fill();
      ctx.stroke();
      // Spinning roller wheels
      const wheelRot = t * 14;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(-r * 0.6, r * 0.58, 5, wheelRot, wheelRot + Math.PI * 1.6);
      ctx.arc(r * 0.6, r * 0.58, 5, wheelRot, wheelRot + Math.PI * 1.6);
      ctx.fill();
      // Lean sprinter body + athletic headband
      ctx.fillStyle = isFlash ? '#fff' : isChill ? '#67e8f9' : '#22c55e';
      ctx.beginPath();
      ctx.arc(0, -r * 0.12 + bob * 0.6, r * 0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-r * 0.52, -r * 0.35 + bob * 0.6, r * 1.04, 7);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-r * 0.36, -r * 0.31 + bob * 0.6, r * 0.72, 3);
    } else {
      // Yoga Ball Bouncer — glossy ribbed bouncy exercise sphere!
      const squash = 1 + Math.sin(t * 10 + e.wobble) * 0.09;
      ctx.scale(squash, 1 / squash);
      ctx.fillStyle = isFlash ? '#fff' : isChill ? '#67e8f9' : '#8b5cf6';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Ribbed elastic ridges
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.92, r * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.32, -r * 0.36, r * 0.25, r * 0.14, -0.5, 0, Math.PI * 2);
      ctx.fill();
      // Fierce eyes
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-6, -2, 3.5, 0, Math.PI * 2);
      ctx.arc(6, -2, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawBigAlBoss(ctx: CanvasRenderingContext2D, e: Enemy, isFlash: boolean) {
    const t = this.runTimeSec;
    const flex = Math.sin(t * 4.5) * 4;
    const shieldActive = (e.bossShieldTimer ?? 0) > 0;
    const armPunch = (e.bossArmRecoil ?? 0) * 18;
    const skin = isFlash ? '#fff' : '#e8a87c';
    const skinShade = '#b8764f';

    ctx.strokeStyle = '#181412';
    ctx.lineWidth = 4;

    // Ground contact shadow
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 72, 74, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Muscular Legs + Athletic Shorts + Sneakers
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(-42, 30, 84, 34, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.roundRect(-36, 52, 24, 24, 6);
    ctx.roundRect(12, 52, 24, 24, 6);
    ctx.fill();
    ctx.stroke();
    // Red & white lifting shoes
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.roundRect(-42, 68, 34, 14, 5);
    ctx.roundRect(8, 68, 34, 14, 5);
    ctx.fill();
    ctx.stroke();

    // HUGE Sculpted Biceps, Deltoids & Forearms (both sides flexing!)
    for (let side = -1; side <= 1; side += 2) {
      ctx.save();
      ctx.scale(side, 1);
      // Giant spherical deltoid shoulder
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(54, -22 + flex * 0.4, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Massive peaking bicep
      ctx.beginPath();
      ctx.ellipse(72 + armPunch * 0.5, 4, 22, 34, -0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Heavy vascular forearm + clenched fist
      ctx.beginPath();
      ctx.ellipse(76 + armPunch, 34, 16, 22, 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Muscle striation highlight
      ctx.strokeStyle = skinShade;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(70, 0, 14, -1.1, 0.8);
      ctx.stroke();
      // Wrist wrap tape
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#181412';
      ctx.lineWidth = 2.5;
      ctx.fillRect(62 + armPunch, 22, 26, 8);
      ctx.strokeRect(62 + armPunch, 22, 26, 8);
      ctx.restore();
    }

    // Tight Fitted Crimson Gym Shirt stretched over massive V-taper torso!
    ctx.fillStyle = isFlash ? '#fff' : '#dc2626';
    ctx.strokeStyle = '#181412';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-54, -36);
    ctx.lineTo(54, -36);
    ctx.lineTo(42, 34);
    ctx.lineTo(-42, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Pectoral & tight shirt tension lines
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-36, -6);
    ctx.quadraticCurveTo(-18, 6, -2, -2);
    ctx.quadraticCurveTo(18, 6, 36, -6);
    ctx.stroke();
    // Bold shirt text stencil "BIG AL"
    ctx.fillStyle = '#fef2f2';
    ctx.font = '900 18px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BIG AL', 0, 16);

    // Wide Leather Weightlifting Belt & Brass Buckle
    ctx.fillStyle = '#3f2718';
    ctx.strokeStyle = '#181412';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-45, 24, 90, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-14, 24, 28, 16);
    ctx.strokeRect(-14, 24, 28, 16);

    // Broad Traps & Fierce Head with Athletic Headband
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, -56, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Thick traps collar
    ctx.fillStyle = skinShade;
    ctx.beginPath();
    ctx.ellipse(0, -37, 30, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Headband
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-26, -70, 52, 10);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-26, -67, 52, 4);
    // Fierce eyebrows, glowing eyes & determined grin
    ctx.strokeStyle = '#181412';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-16, -59);
    ctx.lineTo(-4, -54);
    ctx.moveTo(16, -59);
    ctx.lineTo(4, -54);
    ctx.stroke();
    ctx.fillStyle = '#181412';
    ctx.beginPath();
    ctx.arc(-9, -51, 3.8, 0, Math.PI * 2);
    ctx.arc(9, -51, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.roundRect(-12, -43, 24, 7, 3);
    ctx.fill();
    ctx.stroke();

    // Protein Flex Shield glowing golden-amber defensive dome!
    if (shieldActive) {
      ctx.save();
      const pulse = 1 + Math.sin(t * 14) * 0.04;
      ctx.strokeStyle = '#fbbf24';
      ctx.fillStyle = 'rgba(251,191,36,0.18)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, -6, 98 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([16, 12]);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -6, 106 * pulse, t * 2, t * 2 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  private drawChronoOrSovereignBoss(
    ctx: CanvasRenderingContext2D,
    e: Enemy,
    isFlash: boolean,
    isChrono: boolean
  ) {
    const r = e.radius;
    const t = this.runTimeSec;
    const arch = e.bossArchetypeId ? BOSS_ARCHETYPE_MAP[e.bossArchetypeId] : null;
    const accent = arch?.accentColor ?? (isChrono ? '#ffd166' : '#ff5c72');
    const cPhase = e.chronoPhase ?? 0;

    // Outer orbiting clock-rune ring for Chrono-Rind Sovereign
    if (isChrono) {
      ctx.save();
      ctx.rotate(t * (cPhase === 0 ? 1.4 : cPhase === 1 ? -1.8 : 2.2));
      ctx.strokeStyle = cPhase === 2 ? '#e11d48' : '#ffd166';
      ctx.lineWidth = 4;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 * i) / 6;
        const ox = Math.cos(a) * r * 1.42;
        const oy = Math.sin(a) * r * 1.42;
        ctx.fillStyle = cPhase === 1 ? '#38bdf8' : cPhase === 2 ? '#e11d48' : '#ffd166';
        ctx.strokeStyle = '#1b0810';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(ox, oy - 13);
        ctx.lineTo(ox + 10, oy);
        ctx.lineTo(ox, oy + 13);
        ctx.lineTo(ox - 10, oy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Main armored sovereign melon silhouette
    const grad = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.1, 0, 0, r * 1.15);
    if (isFlash) {
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(1, '#ffe4e6');
    } else if (isChrono) {
      grad.addColorStop(0, '#9f1239');
      grad.addColorStop(0.55, '#4c0519');
      grad.addColorStop(1, '#1c0510');
    } else {
      grad.addColorStop(0, accent);
      grad.addColorStop(0.65, '#3b1c2e');
      grad.addColorStop(1, '#170d16');
    }
    ctx.fillStyle = grad;
    ctx.strokeStyle = isChrono ? '#ffd166' : '#1b120c';
    ctx.lineWidth = isChrono ? 5 : 4;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner melon rind stripes
    ctx.strokeStyle = isChrono ? 'rgba(255,209,102,0.28)' : 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 3.5;
    for (let s = -2; s <= 2; s++) {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.86, s * 0.42 - 0.8, s * 0.42 + 0.8);
      ctx.stroke();
    }

    // Clock-face dial / hourglass core in chest for Chrono-Rind
    if (isChrono) {
      ctx.fillStyle = '#fffbeb';
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, r * 0.06, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Hands spinning with phase
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, r * 0.06);
      ctx.lineTo(Math.cos(t * 2.8) * r * 0.28, r * 0.06 + Math.sin(t * 2.8) * r * 0.28);
      ctx.stroke();
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.06);
      ctx.lineTo(Math.cos(t * 0.7) * r * 0.21, r * 0.06 + Math.sin(t * 0.7) * r * 0.21);
      ctx.stroke();
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(0, r * 0.06, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Glowing sovereign eyes
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(-r * 0.28, -r * 0.1, r * 0.14, r * 0.09, 0.2, 0, Math.PI * 2);
      ctx.ellipse(r * 0.28, -r * 0.1, r * 0.14, r * 0.09, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Royal Crown atop head
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = '#1b0810';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-r * 0.56, -r * 0.68);
    ctx.lineTo(-r * 0.44, -r * 1.24);
    ctx.lineTo(-r * 0.18, -r * 0.9);
    ctx.lineTo(0, -r * 1.38);
    ctx.lineTo(r * 0.18, -r * 0.9);
    ctx.lineTo(r * 0.44, -r * 1.24);
    ctx.lineTo(r * 0.56, -r * 0.68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.arc(0, -r * 0.88, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawDangerBossArchetype(ctx: CanvasRenderingContext2D, e: Enemy, isFlash: boolean) {
    const id = e.bossArchetypeId;
    const r = e.radius;
    const t = this.runTimeSec;
    ctx.save();
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 4;

    if (id === 'melon_monarch') {
      // Regal striped emerald Melon King with golden shoulder pauldrons & ruby crown
      ctx.fillStyle = '#f5be41';
      ctx.beginPath();
      ctx.ellipse(-r * 0.85, 0, r * 0.34, r * 0.44, -0.2, 0, Math.PI * 2);
      ctx.ellipse(r * 0.85, 0, r * 0.34, r * 0.44, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isFlash ? '#fff' : '#22a854';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!isFlash) {
        ctx.strokeStyle = '#115e31';
        ctx.lineWidth = 6;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.arc(i * r * 0.16, 0, r * 0.85, -1.1, 1.1);
          ctx.stroke();
        }
      }
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.56, -r * 0.65);
      ctx.lineTo(-r * 0.42, -r * 1.25);
      ctx.lineTo(-r * 0.16, -r * 0.88);
      ctx.lineTo(0, -r * 1.38);
      ctx.lineTo(r * 0.16, -r * 0.88);
      ctx.lineTo(r * 0.42, -r * 1.25);
      ctx.lineTo(r * 0.56, -r * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(0, -r * 0.9, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(-r * 0.28, -r * 0.08, r * 0.14, 0, Math.PI * 2);
      ctx.arc(r * 0.28, -r * 0.08, r * 0.14, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === 'bramble_king') {
      // Thorny bark titan with antler roots & spiked vine halo
      ctx.strokeStyle = '#166534';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.22, t * 0.7, t * 0.7 + Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8 + t * 0.7;
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05);
        ctx.lineTo(Math.cos(a + 0.14) * r * 1.38, Math.sin(a + 0.14) * r * 1.38);
        ctx.lineTo(Math.cos(a - 0.14) * r * 1.15, Math.sin(a - 0.14) * r * 1.15);
        ctx.closePath();
        ctx.fill();
      }
      // Antler branches
      ctx.strokeStyle = '#5c3a21';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.45, -r * 0.6); ctx.lineTo(-r * 0.95, -r * 1.32);
      ctx.moveTo(r * 0.45, -r * 0.6); ctx.lineTo(r * 0.95, -r * 1.32);
      ctx.stroke();
      ctx.fillStyle = isFlash ? '#fff' : '#4d331f';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-r * 0.95, -r * 0.92, r * 1.9, r * 1.84, r * 0.48);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#84cc16';
      ctx.beginPath();
      ctx.ellipse(-r * 0.3, -r * 0.12, r * 0.17, r * 0.09, 0.25, 0, Math.PI * 2);
      ctx.ellipse(r * 0.3, -r * 0.12, r * 0.17, r * 0.09, -0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === 'cinder_sovereign') {
      // Cracked volcanic obsidian juggernaut with glowing magma veins & flame crown
      for (let i = -2; i <= 2; i++) {
        const fh = r * (0.45 + Math.abs(Math.sin(t * 14 + i)) * 0.38);
        ctx.fillStyle = i % 2 === 0 ? '#f97316' : '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(i * r * 0.3 - r * 0.18, -r * 0.65);
        ctx.lineTo(i * r * 0.3, -r * 0.65 - fh);
        ctx.lineTo(i * r * 0.3 + r * 0.18, -r * 0.65);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = isFlash ? '#fff' : '#292524';
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!isFlash) {
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-r * 0.6, -r * 0.3); ctx.lineTo(-r * 0.1, 0); ctx.lineTo(-r * 0.45, r * 0.55);
        ctx.moveTo(r * 0.55, -r * 0.35); ctx.lineTo(r * 0.15, 0); ctx.lineTo(r * 0.5, r * 0.5);
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(0, r * 0.15, r * 0.24, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (id === 'storm_conductor') {
      // Brass & cobalt tesla monarch with dual pylons & orbiting lightning ring
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.32, t * 2.5, t * 2.5 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      for (let side = -1; side <= 1; side += 2) {
        ctx.fillStyle = '#d97706';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(side * r * 0.72 - 12, -r * 1.05, 24, r * 0.7, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.arc(side * r * 0.72, -r * 1.08, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = isFlash ? '#fff' : '#1e3a8a';
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(-r * 0.58, -r * 0.16, r * 1.16, r * 0.22);
    } else if (id === 'eclipse_warden') {
      // Crescent-horned twilight reaper wrapped in violet/gold eclipse halo
      ctx.fillStyle = 'rgba(168,85,247,0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#1e1b4b';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, -r * 0.78, r * 0.58, 0.2, Math.PI - 0.2);
      ctx.arc(0, -r * 0.96, r * 0.44, Math.PI - 0.35, 0.35, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isFlash ? '#fff' : '#2e1065';
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.moveTo(-r * 0.45, -r * 0.08); ctx.lineTo(-r * 0.1, r * 0.06); ctx.lineTo(-r * 0.4, r * 0.14); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(r * 0.45, -r * 0.08); ctx.lineTo(r * 0.1, r * 0.06); ctx.lineTo(r * 0.4, r * 0.14); ctx.closePath(); ctx.fill();
    } else {
      // abyssal_apex: cosmic void leviathan with jagged obsidian fins & event-horizon rings
      ctx.save();
      ctx.rotate(-t * 1.8);
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.5, r * 0.55, 0.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.5, r * 0.55, -0.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = isFlash ? '#fff' : '#0f0720';
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 5;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12 + t * 0.35;
        const rr = i % 2 === 0 ? r * 1.14 : r * 0.86;
        if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(-r * 0.28, -r * 0.14, r * 0.13, 0, Math.PI * 2);
      ctx.arc(r * 0.28, -r * 0.14, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.ellipse(0, r * 0.26, r * 0.36, r * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawSlash(ctx: CanvasRenderingContext2D, sl: SlashArc) {
    const a = clamp(sl.life / sl.maxLife, 0, 1);
    const p = 1 - a; // 0 -> 1 over swing lifetime
    const easeOut = 1 - Math.pow(1 - p, 2.4);
    const sd = sl.swingDir ?? 1;
    const R = sl.range;
    const half = sl.arcWidth * 0.5;
    const wid = sl.weaponId;
    const tier = sl.tier ?? 1;

    // Helper: draw a razor-tapered crescent blade sweep (thick center, sharp needle tips!)
    const drawCrescent = (
      outerR: number,
      thickness: number,
      startA: number,
      endA: number,
      fill: string,
      strokeCol?: string,
      strokeW = 0,
      innerRatio = 0.52
    ) => {
      const steps = 18;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const ang = startA + (endA - startA) * t;
        const r = outerR * (0.9 + 0.1 * Math.sin(t * Math.PI));
        const px = Math.cos(ang) * r;
        const py = Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      for (let i = steps; i >= 0; i--) {
        const t = i / steps;
        const ang = startA + (endA - startA) * t;
        const env = Math.pow(Math.sin(t * Math.PI), 0.78);
        const rOut = outerR * (0.9 + 0.1 * Math.sin(t * Math.PI));
        const rIn = Math.max(0, rOut - thickness * env * (1.0 - (1 - innerRatio) * 0.25));
        ctx.lineTo(Math.cos(ang) * rIn, Math.sin(ang) * rIn);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (strokeCol && strokeW > 0) {
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = strokeW;
        ctx.stroke();
      }
    };

    ctx.save();
    ctx.translate(sl.x, sl.y);
    ctx.rotate(sl.angle);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Sweep window progressively races across the arc!
    const headFrac = Math.min(1, p * 2.1);
    const tailFrac = Math.max(0, (p - 0.18) / 0.82);
    const sweepStart = sd > 0 ? -half + sl.arcWidth * tailFrac : half - sl.arcWidth * tailFrac;
    const sweepEnd = sd > 0 ? -half + sl.arcWidth * headFrac : half - sl.arcWidth * headFrac;
    const tipAng = sweepEnd;

    // 1. ECLIPSE DAGGER — Cross-cut X shadow execution flash!
    if (wid === 'eclipse_dagger') {
      const s = R * (0.65 + easeOut * 0.65);
      ctx.globalAlpha = a;
      // Expanding eclipse halo
      ctx.strokeStyle = '#7344b8';
      ctx.lineWidth = 4 * a;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.58, 0, Math.PI * 2);
      ctx.stroke();
      // Razor X-slashes
      for (const rot of [-0.65 * sd, 0.85 * sd]) {
        ctx.save();
        ctx.rotate(rot);
        ctx.fillStyle = '#581c87';
        ctx.beginPath();
        ctx.moveTo(-s * 0.9, 0);
        ctx.quadraticCurveTo(0, -14 * a, s * 1.15, 0);
        ctx.quadraticCurveTo(0, 14 * a, -s * 0.9, 0);
        ctx.fill();
        ctx.fillStyle = '#f5d0fe';
        ctx.beginPath();
        ctx.moveTo(-s * 0.68, 0);
        ctx.quadraticCurveTo(0, -5.5 * a, s * 0.98, 0);
        ctx.quadraticCurveTo(0, 5.5 * a, -s * 0.68, 0);
        ctx.fill();
        ctx.restore();
      }
      // Center star glint
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 9 * a, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // 2. RIND SLICER — Watermelon wedge crescent cleave + flying seeds!
    if (wid === 'rind_slicer') {
      const outer = R * (0.86 + easeOut * 0.14);
      ctx.globalAlpha = a * 0.96;
      drawCrescent(outer, 34 * (0.6 + 0.4 * a), sweepStart, sweepEnd, '#15803d', '#14161a', 2.4);
      drawCrescent(outer - 5, 23 * (0.6 + 0.4 * a), sweepStart, sweepEnd, '#86efac');
      drawCrescent(outer - 12, 16 * (0.6 + 0.4 * a), sweepStart, sweepEnd, '#fb7185');
      // Crisp inner highlight wave
      drawCrescent(outer - 2, 5.5 * a, sweepStart, sweepEnd, '#fffdf7');
      // Flying watermelon seeds along the cleave
      ctx.fillStyle = '#18181b';
      for (let i = 0; i < 6; i++) {
        const f = i / 5;
        const sa = -half + sl.arcWidth * f;
        const sr = outer * (0.72 + easeOut * 0.24) + (i % 2 === 0 ? 7 : -6);
        ctx.beginPath();
        ctx.ellipse(Math.cos(sa) * sr, Math.sin(sa) * sr, 4.2 * a, 2.3 * a, sa, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    // 3b. FORGE HAMMER — Molten anvil shockwave slam with magma cracks & flying ember sparks!
    if (wid === 'forge_hammer') {
      const impact = Math.min(1, p * 1.6);
      const ease = 1 - Math.pow(1 - impact, 3);
      ctx.globalAlpha = a;
      // Outer orange molten shock cone
      const rad = R * (0.45 + ease * 0.58);
      ctx.fillStyle = `rgba(249, 115, 22, ${0.28 * a})`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, rad, -0.82, 0.82);
      ctx.closePath();
      ctx.fill();
      // Jagged glowing magma fissure lines radiating from impact point
      const cx = rad * 0.72;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3.2 * a;
      for (let i = -2; i <= 2; i++) {
        const ang = i * 0.34;
        ctx.beginPath();
        ctx.moveTo(cx * 0.45, Math.sin(ang) * 8);
        ctx.lineTo(cx * 0.75, Math.sin(ang) * 28 + (i % 2 === 0 ? 7 : -6));
        ctx.lineTo(rad * 1.02, Math.sin(ang) * 44);
        ctx.stroke();
      }
      // Crisp forged shockwave crescent
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 8.5 * a + 2;
      ctx.beginPath();
      ctx.arc(0, 0, rad, -0.78, 0.78);
      ctx.stroke();
      ctx.strokeStyle = '#fff7ed';
      ctx.lineWidth = 2.6 * a;
      ctx.beginPath();
      ctx.arc(0, 0, rad, -0.62, 0.62);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // 3c. MYCELIUM WHIP — Bioluminescent teal/coral fungal whip lash with bursting spore nodes!
    if (wid === 'mycelium_whip') {
      const len = R * (0.58 + Math.sin(Math.min(1, p * 1.38) * Math.PI * 0.5) * 0.5);
      const amp = 30 * sd * Math.sin(p * Math.PI * 2.4) * (1 - p * 0.55);
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#042f2e';
      ctx.lineWidth = 12.5 * a + 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(len * 0.32, amp, len * 0.66, -amp * 0.92, len, amp * 0.14);
      ctx.stroke();
      ctx.strokeStyle = '#14b8a6';
      ctx.lineWidth = 7.5 * a + 1.5;
      ctx.stroke();
      ctx.strokeStyle = '#99f6e4';
      ctx.lineWidth = 2.8 * a;
      ctx.stroke();
      // Glowing fungal spore nodes along lash
      for (let i = 1; i <= 4; i++) {
        const t = i / 5;
        const tx = len * t;
        const ty = Math.sin(t * Math.PI * 2) * amp * 0.5;
        ctx.fillStyle = i % 2 === 0 ? '#fb7185' : '#fde047';
        ctx.beginPath();
        ctx.arc(tx, ty, (4.5 - i * 0.4) * a + 1, 0, Math.PI * 2);
        ctx.fill();
      }
      // Radiant blossom crack at whip tip
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(len, amp * 0.14, 7.5 * a + 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(len, amp * 0.14, 3.5 * a, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // 3. THORNY VINE — Whipping elastic S-curve vine with thorns & tip crack star!
    if (wid === 'thorny_vine') {
      const len = R * (0.55 + Math.sin(Math.min(1, p * 1.35) * Math.PI * 0.5) * 0.52);
      const amp = 26 * sd * Math.sin(p * Math.PI * 2.2) * (1 - p * 0.6);
      ctx.globalAlpha = a;
      // Outer dark whip trail
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 12 * a + 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(len * 0.34, amp, len * 0.68, -amp * 0.9, len, amp * 0.15);
      ctx.stroke();
      // Main emerald vine body
      ctx.strokeStyle = '#3fae63';
      ctx.lineWidth = 7.5 * a + 1.5;
      ctx.stroke();
      // Highlight core
      ctx.strokeStyle = '#bef264';
      ctx.lineWidth = 2.8 * a;
      ctx.stroke();
      // Sharp thorns protruding along the whip
      ctx.fillStyle = '#d9f99d';
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 1.2;
      for (let i = 1; i <= 5; i++) {
        const t = i / 6;
        const tx = len * t;
        const ty = Math.sin(t * Math.PI * 2) * amp * 0.52;
        const dir = i % 2 === 0 ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(tx - 4, ty);
        ctx.lineTo(tx + 5, ty + dir * 13 * a);
        ctx.lineTo(tx + 6, ty);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Snap-crack star burst at whip tip
      const tx = len;
      const ty = amp * 0.15;
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const r = (k % 2 === 0 ? 22 : 7) * (0.4 + 0.6 * a);
        const ka = (Math.PI * 2 * k) / 8 + p * 1.4;
        if (k === 0) ctx.moveTo(tx + Math.cos(ka) * r, ty + Math.sin(ka) * r);
        else ctx.lineTo(tx + Math.cos(ka) * r, ty + Math.sin(ka) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    }

    // 4. WATERMELON HAMMER — Crushing radial rind slam + floor cracks + pulp burst!
    if (wid === 'watermelon_hammer') {
      const ix = R * 0.64;
      const burstR = R * (0.42 + easeOut * 0.55);
      // Sweeping smash trail leading into impact
      ctx.globalAlpha = a * 0.85;
      drawCrescent(R * 0.78, 28 * a, -half * 0.9 * sd, 0.25 * sd, '#16a34a', '#14161a', 2);
      drawCrescent(R * 0.73, 14 * a, -half * 0.8 * sd, 0.2 * sd, '#fb7185');
      // Ground shatter cracks at slam center
      ctx.save();
      ctx.translate(ix, 0);
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#14161a';
      ctx.lineWidth = 4 * a;
      for (let k = 0; k < 7; k++) {
        const ca = (Math.PI * 2 * k) / 7 + 0.2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ca) * 10, Math.sin(ca) * 10);
        ctx.lineTo(Math.cos(ca + 0.14) * burstR * 0.55, Math.sin(ca + 0.14) * burstR * 0.55);
        ctx.lineTo(Math.cos(ca - 0.06) * burstR * 0.92, Math.sin(ca - 0.06) * burstR * 0.92);
        ctx.stroke();
      }
      // Radial pulp & rind shock ring
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 10 * a;
      ctx.beginPath();
      ctx.arc(0, 0, burstR * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#86efac';
      ctx.lineWidth = 4.5 * a;
      ctx.beginPath();
      ctx.arc(0, 0, burstR * 0.92, 0, Math.PI * 2);
      ctx.stroke();
      // Flying melon chunks & seeds
      for (let k = 0; k < 8; k++) {
        const ca = (Math.PI * 2 * k) / 8 + p * 0.5;
        const cr = burstR * (0.48 + (k % 2) * 0.32);
        ctx.fillStyle = k % 2 === 0 ? '#f43f5e' : '#22c55e';
        ctx.strokeStyle = '#14161a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(Math.cos(ca) * cr, Math.sin(ca) * cr, 6.5 * a, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
      return;
    }

    // 5. PISTON CRUSHER & MECH PUNCH — Pneumatic cone + twin sonic chevrons + steam puffs!
    if (wid === 'piston_crusher' || sl.isMechPunch) {
      const len = R * (0.42 + easeOut * 0.68);
      const colMain = sl.isMechPunch ? '#ffaa44' : '#f5be41';
      const colCore = sl.isMechPunch ? '#fff7ed' : '#e2e8f0';
      ctx.globalAlpha = a;
      // Compressed pneumatic spear cone
      ctx.fillStyle = colMain;
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(6, -18 * a);
      ctx.lineTo(len, 0);
      ctx.lineTo(6, 18 * a);
      ctx.lineTo(18, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Inner steel/white core thrust
      ctx.fillStyle = colCore;
      ctx.beginPath();
      ctx.moveTo(10, -8 * a);
      ctx.lineTo(len * 0.92, 0);
      ctx.lineTo(10, 8 * a);
      ctx.closePath();
      ctx.fill();
      // Twin expanding sonic-boom chevrons
      for (let i = 0; i < 2; i++) {
        const cx = len * (0.48 + i * 0.34);
        const w = (34 + i * 18) * (0.65 + easeOut * 0.45);
        ctx.strokeStyle = i === 0 ? '#ffffff' : colMain;
        ctx.lineWidth = (7 - i * 2) * a;
        ctx.beginPath();
        ctx.arc(cx - w * 0.55, 0, w * 0.72, -0.78, 0.78);
        ctx.stroke();
      }
      // Steam exhaust puffs
      ctx.fillStyle = 'rgba(241,245,249,0.72)';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(len * 0.28 + p * 18, side * (18 + p * 22), 11 * a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    // 6. VOID SCYTHE (& Echo Cut) — Reaping cosmic violet/crimson rift crescent!
    if (wid === 'void_scythe') {
      const outer = R * (0.88 + easeOut * 0.16);
      ctx.globalAlpha = sl.isEcho ? a * 0.85 : a;
      // Outer dark void aura
      drawCrescent(outer + 6, 44 * (0.55 + 0.45 * a), sweepStart, sweepEnd, sl.isEcho ? '#4c1d95' : '#2e1065');
      // Vibrant violet reaping blade
      drawCrescent(outer, 28 * (0.6 + 0.4 * a), sweepStart, sweepEnd, '#a855f7', sl.isEcho ? '#f472b6' : '#18181b', 2.2);
      // Crimson-pink cosmic edge
      drawCrescent(outer - 2, 12 * a, sweepStart, sweepEnd, '#ff6495');
      // Razor white rift spine
      drawCrescent(outer - 5, 4.5 * a, sweepStart, sweepEnd, '#faf5ff');
      // Trailing void wisps & stars
      ctx.fillStyle = sl.isEcho ? '#f472b6' : '#e9d5ff';
      for (let i = 0; i < 6; i++) {
        const f = i / 5;
        const wa = -half + sl.arcWidth * f;
        const wr = outer * (0.68 + (i % 2) * 0.28);
        ctx.beginPath();
        ctx.arc(Math.cos(wa) * wr, Math.sin(wa) * wr, (5.5 - i * 0.4) * a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    // 7. CAN OF GASOLINE — Heavy sloshing crimson/amber smack + oil droplets + hazard star!
    if (wid === 'can_of_gasoline') {
      const outer = R * (0.8 + easeOut * 0.16);
      ctx.globalAlpha = a;
      drawCrescent(outer, 30 * a, sweepStart, sweepEnd, '#7f1d1d', '#18181b', 2);
      drawCrescent(outer - 4, 20 * a, sweepStart, sweepEnd, '#e11d48');
      drawCrescent(outer - 9, 10 * a, sweepStart, sweepEnd, '#fbbf24');
      // Dark oil splash blobs
      ctx.fillStyle = '#261a10';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        const f = i / 5;
        const oa = -half + sl.arcWidth * f;
        const or = outer * (0.7 + easeOut * 0.25) + (i % 2 === 0 ? 10 : -8);
        ctx.beginPath();
        ctx.arc(Math.cos(oa) * or, Math.sin(oa) * or, 6 * a, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // 8. TURRET WRENCH — Teal/steel mechanic arc + spinning sparks & gear glints!
    if (wid === 'turret_wrench') {
      const outer = R * (0.84 + easeOut * 0.12);
      ctx.globalAlpha = a;
      drawCrescent(outer, 26 * a, sweepStart, sweepEnd, '#0f766e', '#14161a', 2);
      drawCrescent(outer - 3, 14 * a, sweepStart, sweepEnd, '#2dd4bf');
      drawCrescent(outer - 6, 6 * a, sweepStart, sweepEnd, '#e2e8f0');
      // Metallic sparks flying off the wrench arc
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.6 * a;
      for (let i = 0; i < 5; i++) {
        const f = i / 4;
        const sa = -half + sl.arcWidth * f;
        const r1 = outer * (0.82 + p * 0.12);
        const r2 = r1 + 14 * a;
        ctx.beginPath();
        ctx.moveTo(Math.cos(sa) * r1, Math.sin(sa) * r1);
        ctx.lineTo(Math.cos(sa) * r2, Math.sin(sa) * r2);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // 9. METRONOME RAPIER — Needle-sharp golden fencing lunge + tempo ring & musical glint!
    if (wid === 'metronome_rapier') {
      const len = R * (0.65 + easeOut * 0.5);
      ctx.globalAlpha = a;
      // Golden harmonic pulse ring
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3.5 * a;
      ctx.beginPath();
      ctx.arc(len * 0.25, 0, (24 + easeOut * 34), -0.95, 0.95);
      ctx.stroke();
      // Razor fencing thrust needle
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -12 * a);
      ctx.lineTo(len, 0);
      ctx.lineTo(-6, 12 * a);
      ctx.lineTo(14, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(4, -5.5 * a);
      ctx.lineTo(len * 0.96, 0);
      ctx.lineTo(4, 5.5 * a);
      ctx.closePath();
      ctx.fill();
      // Twin side speed streaks
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2 * a;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(len * 0.2, s * 16);
        ctx.lineTo(len * 0.78, s * 6);
        ctx.stroke();
      }
      // 4-point star glint at rapier point
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(len + 14 * a, 0); ctx.lineTo(len + 3, -3 * a);
      ctx.lineTo(len, -14 * a); ctx.lineTo(len - 3, -3 * a);
      ctx.lineTo(len - 14 * a, 0); ctx.lineTo(len - 3, 3 * a);
      ctx.lineTo(len, 14 * a); ctx.lineTo(len + 3, 3 * a);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    }

    // THE SCYTHE — Sweeping bone-and-obsidian crescent slash with trailing spectral jade arcs!
    if (wid === 'the_scythe') {
      const outer = R * (0.94 + easeOut * 0.16 + (tier - 1) * 0.03);
      ctx.globalAlpha = a;
      drawCrescent(outer + 6, 38 * a, sweepStart, sweepEnd, '#161a1e');
      drawCrescent(outer + 2, 26 * a, sweepStart, sweepEnd, '#2e3438', '#3ee89b', 2);
      drawCrescent(outer - 2, 16 * a, sweepStart, sweepEnd, '#3ee89b');
      drawCrescent(outer - 4, 8 * a, sweepStart, sweepEnd, '#c9c2b2');
      drawCrescent(outer - 1, 3.8 * a, sweepStart, sweepEnd, '#9cf6d9');
      // Soul-bound jade rune flecks trailing off the reaping arc
      for (let i = 0; i < 7; i++) {
        const f = i / 6;
        const da = -half + sl.arcWidth * f;
        const dr = outer * (0.72 + easeOut * 0.34) + (i % 2 === 0 ? 10 : -8);
        const dx = Math.cos(da) * dr;
        const dy = Math.sin(da) * dr;
        ctx.save();
        ctx.translate(dx, dy);
        ctx.rotate(da + p * 3.4);
        ctx.fillStyle = i % 2 === 0 ? '#9cf6d9' : '#c9c2b2';
        ctx.beginPath();
        ctx.moveTo(0, -5.5 * a);
        ctx.lineTo(3.8 * a, 0);
        ctx.lineTo(0, 5.5 * a);
        ctx.lineTo(-3.8 * a, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      // Subtle reaping blade tip silhouette
      const tipX = Math.cos(tipAng) * (outer * 0.96);
      const tipY = Math.sin(tipAng) * (outer * 0.96);
      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.rotate(tipAng + Math.PI * 0.5 * sd);
      ctx.fillStyle = '#c9c2b2';
      ctx.strokeStyle = '#3ee89b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -14 * a);
      ctx.quadraticCurveTo(10 * a, 0, 0, 14 * a);
      ctx.quadraticCurveTo(3 * a, 0, 0, -14 * a);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.restore();
      return;
    }

    // Rich multi-layered fallback crescent (never a plain bent line!)
    const outer = R * (0.82 + easeOut * 0.14 + (tier - 1) * 0.03);
    ctx.globalAlpha = a;
    drawCrescent(outer, 28 * a, sweepStart, sweepEnd, sl.color, '#14161a', 2.2);
    drawCrescent(outer - 4, 14 * a, sweepStart, sweepEnd, sl.accent);
    drawCrescent(outer - 2, 5 * a, sweepStart, sweepEnd, '#ffffff');
    ctx.restore();
  }

  private drawProjectile(ctx: CanvasRenderingContext2D, pr: Projectile) {
    ctx.save();
    ctx.translate(pr.x, pr.y);
    const velAng = Math.atan2(pr.vy, pr.vx);
    const t = this.runTimeSec;

    // 0. 8 SIGNATURE EXPANSION: Ultra-detailed custom projectile models!
    if (this.drawSignatureProjectile(ctx, pr, velAng, t)) {
      ctx.restore();
      return;
    }

    // 1. ROARING ANIMATED FIRE FLAME — evolves visibly across Flamethrower Tiers I → IV!
    if (pr.isFireFlame || pr.weaponId === 'flamethrower' || pr.weaponId === 'dragon_pepper' || pr.weaponId === 'magma_ring') {
      const lifeRatio = clamp(pr.life / 0.6, 0.25, 1);
      const fTier = pr.weaponId === 'flamethrower' ? (pr.weaponTier ?? 1) : 1;
      const tierScale = fTier === 4 ? 1.24 : fTier === 3 ? 1.14 : fTier === 2 ? 1.07 : 1.0;
      const r = pr.radius * (0.9 + (1 - lifeRatio) * 0.72) * tierScale;
      ctx.rotate(velAng);

      // Tier-specific flame palettes: T1 orange-red | T2 golden-amber | T3 blue plasma | T4 solar violet-white-gold
      const stop0 = fTier === 4 ? '#ffffff' : fTier === 3 ? '#f0f9ff' : '#fffbeb';
      const stop1 = fTier === 4 ? '#fef08a' : fTier === 3 ? '#7dd3fc' : fTier === 2 ? '#fde047' : '#fde047';
      const stop2 = fTier === 4 ? '#e879f9' : fTier === 3 ? '#0284c7' : fTier === 2 ? '#f59e0b' : '#f97316';
      const stop3 = fTier === 4 ? '#6b21a8' : fTier === 3 ? '#1e3a8a' : fTier === 2 ? '#ea580c' : '#dc2626';
      const stop4 = fTier === 4 ? 'rgba(88,28,135,0)' : fTier === 3 ? 'rgba(23,37,84,0)' : 'rgba(153,27,27,0)';
      const tongueFill = fTier === 4 ? 'rgba(232,121,249,0.88)' : fTier === 3 ? 'rgba(56,189,248,0.88)' : fTier === 2 ? 'rgba(251,191,36,0.88)' : 'rgba(249,115,22,0.85)';
      const sparkFill = fTier === 4 ? '#fef9c3' : fTier === 3 ? '#bae6fd' : '#fde047';

      // Tier III–IV outer plasma heat halo
      if (fTier >= 3) {
        ctx.fillStyle = fTier === 4 ? 'rgba(217,70,239,0.22)' : 'rgba(56,189,248,0.22)';
        ctx.beginPath();
        ctx.ellipse(-r * 0.25, 0, r * 2.05, r * 1.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Main billowing radial gradient plume
      const fg = ctx.createRadialGradient(r * 0.2, 0, r * 0.08, -r * 0.15, 0, r * 1.48);
      fg.addColorStop(0, stop0);
      fg.addColorStop(0.28, stop1);
      fg.addColorStop(0.58, stop2);
      fg.addColorStop(0.84, stop3);
      fg.addColorStop(1, stop4);
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.ellipse(-r * 0.25, Math.sin(t * 32 + pr.x * 0.1) * 2.5, r * 1.58, r * 1.08, 0, 0, Math.PI * 2);
      ctx.fill();

      // Dynamic trailing flame tongues (1 for T1, wide waving for T2, forked double for T3, triple solar roar for T4!)
      const tongueCount = fTier === 4 ? 3 : fTier === 3 ? 2 : 1;
      for (let ti = 0; ti < tongueCount; ti++) {
        const yOff = tongueCount === 1 ? 0 : (ti - (tongueCount - 1) / 2) * r * 0.52;
        const tailW = r * ((fTier >= 2 ? 1.45 : 1.2) + Math.sin(t * 38 + pr.y * 0.1 + ti * 1.9) * 0.45);
        ctx.fillStyle = ti === 1 && fTier === 4 ? '#fef08a' : tongueFill;
        ctx.beginPath();
        ctx.moveTo(r * 0.65, yOff * 0.35);
        ctx.quadraticCurveTo(0, yOff - r * 0.85, -tailW * 1.32, yOff + Math.sin(t * 40 + pr.x + ti * 2) * r * 0.42);
        ctx.quadraticCurveTo(0, yOff + r * 0.85, r * 0.65, yOff * 0.35);
        ctx.fill();
      }

      // Tier IV crackling shock-ring ripple around the leading flame head
      if (fTier === 4) {
        ctx.strokeStyle = 'rgba(254,249,195,0.72)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(r * 0.15, 0, r * 0.68, r * 0.92, 0, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();
      }

      // Incandescent inner core
      ctx.fillStyle = fTier === 4 ? '#ffffff' : fTier === 3 ? '#e0f2fe' : '#fef9c3';
      ctx.beginPath();
      ctx.ellipse(r * 0.24, 0, r * (0.48 + (fTier - 1) * 0.05), r * (0.34 + (fTier - 1) * 0.04), 0, 0, Math.PI * 2);
      ctx.fill();

      // Trailing ember/plasma sparks on Tier II+
      if (fTier >= 2) {
        const sparks = fTier === 4 ? 3 : fTier === 3 ? 2 : 1;
        ctx.fillStyle = sparkFill;
        for (let si = 0; si < sparks; si++) {
          const sx = -r * (0.8 + si * 0.45) - Math.sin(t * 28 + si * 3 + pr.x) * 4;
          const sy = Math.cos(t * 24 + si * 2.4 + pr.y) * r * 0.72;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.2 + (fTier === 4 ? 0.9 : 0), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
      return;
    }

    // 2. GLOSSY ARCING GASOLINE STREAM (Can of Gasoline)
    if (pr.isFuelPour || pr.weaponId === 'can_of_gasoline') {
      ctx.rotate(velAng);
      ctx.fillStyle = '#1c1917';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pr.radius * 1.25, 0);
      ctx.quadraticCurveTo(0, -pr.radius * 0.95, -pr.radius * 1.4, 0);
      ctx.quadraticCurveTo(0, pr.radius * 0.95, pr.radius * 1.25, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.ellipse(pr.radius * 0.25, -pr.radius * 0.2, pr.radius * 0.52, pr.radius * 0.22, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // 3. DETAILED CORKED GLASS POTIONS (Brewster's 4 exclusive potions)
    if (pr.isPotion || pr.weaponId === 'healing_potion' || pr.weaponId === 'acid_flask' || pr.weaponId === 'frost_vial' || pr.weaponId === 'volatile_brew') {
      ctx.rotate((pr.spin ?? 0) * 1.4);
      const liq = pr.weaponId === 'healing_potion'
        ? '#22c55e'
        : pr.weaponId === 'acid_flask'
          ? '#84cc16'
          : pr.weaponId === 'frost_vial'
            ? '#0ea5e9'
            : (pr.brewMode === 0 ? '#f97316' : pr.brewMode === 1 ? '#facc15' : '#a855f7');
      // Cork stopper & neck
      ctx.fillStyle = '#b45309';
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-3.5, -pr.radius - 6, 7, 5);
      ctx.strokeRect(-3.5, -pr.radius - 6, 7, 5);
      // Glass bulb
      ctx.fillStyle = '#e0f2fe';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 1, pr.radius + 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Sloshing liquid interior
      ctx.fillStyle = liq;
      ctx.beginPath();
      ctx.arc(0, 1, pr.radius - 0.6, -0.2, Math.PI + 0.2);
      ctx.closePath();
      ctx.fill();
      // Glossy glass highlight + cross/spark emblem
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.beginPath();
      ctx.ellipse(-pr.radius * 0.38, -pr.radius * 0.22, 2.5, 4.5, -0.35, 0, Math.PI * 2);
      ctx.fill();
      if (pr.weaponId === 'healing_potion') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-1.5, -1, 3, 7);
        ctx.fillRect(-3.5, 1, 7, 3);
      }
      ctx.restore();
      return;
    }

    // 4. PLAYING CARDS
    if (pr.weaponId === 'deck_of_cards') {
      const suitIdx = pr.cardSuit ?? 0;
      const suits = ['♠', '♥', '♦', '♣'];
      const isRed = suitIdx === 1 || suitIdx === 2;
      ctx.rotate((pr.spin ?? 0) * 1.8);
      ctx.fillStyle = '#fffdf7';
      ctx.strokeStyle = isRed ? '#dc2626' : '#18181b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-8, -11, 16, 22, 3);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1;
      ctx.strokeRect(-5.5, -8.5, 11, 17);
      ctx.fillStyle = isRed ? '#dc2626' : '#111827';
      ctx.font = '800 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(suits[suitIdx], 0, 0.5);
    } else if (pr.weaponId === 'volleyball') {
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
    } else if (pr.weaponId === 'water_balloon') {
      ctx.rotate(velAng);
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, pr.radius * 1.18, pr.radius * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.moveTo(-pr.radius * 1.05, 0);
      ctx.lineTo(-pr.radius * 1.5, -4);
      ctx.lineTo(-pr.radius * 1.5, 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(224,242,254,0.9)';
      ctx.beginPath();
      ctx.ellipse(pr.radius * 0.25, -pr.radius * 0.3, pr.radius * 0.42, pr.radius * 0.18, -0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (pr.weaponId === 'frost_wand') {
      // Faceted glacial shard crystal
      ctx.rotate(velAng);
      ctx.fillStyle = '#7dd3fc';
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pr.radius * 1.55, 0);
      ctx.lineTo(0, -pr.radius * 0.72);
      ctx.lineTo(-pr.radius * 1.35, 0);
      ctx.lineTo(0, pr.radius * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f0f9ff';
      ctx.beginPath();
      ctx.moveTo(pr.radius * 1.1, 0);
      ctx.lineTo(-pr.radius * 0.4, -pr.radius * 0.28);
      ctx.lineTo(-pr.radius * 0.4, pr.radius * 0.28);
      ctx.closePath();
      ctx.fill();
    } else if (pr.weaponId === 'laser_cucumber' || pr.weaponId === 'prism_beam') {
      ctx.rotate(velAng);
      ctx.fillStyle = pr.color;
      ctx.globalAlpha = 0.38;
      ctx.beginPath();
      ctx.roundRect(-pr.radius * 2.2, -pr.radius * 0.9, pr.radius * 4.4, pr.radius * 1.8, pr.radius);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = pr.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-pr.radius * 1.7, -pr.radius * 0.45, pr.radius * 3.4, pr.radius * 0.9, pr.radius * 0.5);
      ctx.fill();
      ctx.stroke();
    } else if (pr.weaponId === 'seed_rifle' || pr.weaponId === 'juice_smg' || pr.weaponId === 'golden_minigun' || pr.weaponId === 'pulp_shotgun') {
      // Aerodynamic pointed seed/brass tracer bullet with motion streak
      ctx.rotate(velAng);
      ctx.strokeStyle = pr.accent;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = pr.radius * 0.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-pr.radius * 2.4, 0);
      ctx.lineTo(-pr.radius * 0.3, 0);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = pr.color;
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(pr.radius * 1.35, 0);
      ctx.quadraticCurveTo(0, -pr.radius * 0.85, -pr.radius * 1.05, -pr.radius * 0.55);
      ctx.lineTo(-pr.radius * 1.05, pr.radius * 0.55);
      ctx.quadraticCurveTo(0, pr.radius * 0.85, pr.radius * 1.35, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(pr.radius * 0.25, -pr.radius * 0.16, pr.radius * 0.24, 0, Math.PI * 2);
      ctx.fill();
    } else if (pr.weaponId === 'seed_mortar' || pr.weaponId === 'rivet_flak') {
      // Heavy riveted steel explosive shell with glowing fuse
      ctx.rotate(velAng);
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-pr.radius * 1.15, -pr.radius * 0.85, pr.radius * 2.3, pr.radius * 1.7, pr.radius * 0.7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-pr.radius * 0.25, -pr.radius * 0.8, pr.radius * 0.5, pr.radius * 1.6);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(-pr.radius * 1.25, 0, pr.radius * 0.48, 0, Math.PI * 2);
      ctx.fill();
    } else if (pr.weaponId === 'runic_orbiter' || pr.weaponId === 'soul_lantern') {
      // Glowing runic energy orb with orbiting sigil ring
      ctx.strokeStyle = pr.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, pr.radius * 1.5, pr.radius * 0.6, t * 5 + pr.x * 0.02, 0, Math.PI * 2);
      ctx.stroke();
      const rg = ctx.createRadialGradient(0, 0, 1, 0, 0, pr.radius * 1.15);
      rg.addColorStop(0, '#ffffff');
      rg.addColorStop(0.45, pr.color);
      rg.addColorStop(1, 'rgba(88,28,135,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, 0, pr.radius * 1.15, 0, Math.PI * 2);
      ctx.fill();
    } else if (pr.boomerang || pr.weaponId === 'sawblade_yoyo') {
      ctx.rotate((pr.spin ?? 0) * 2.2);
      ctx.fillStyle = pr.color;
      ctx.strokeStyle = pr.accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const ang = (Math.PI * 2 * i) / 12;
        const rr = i % 2 === 0 ? pr.radius + 5 : pr.radius - 2;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
        else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(2.5, pr.radius * 0.35), 0, Math.PI * 2);
      ctx.fill();
    } else if (!pr.fromPlayer) {
      // Menacing layered enemy orb with directional tail & glowing inner pupil
      ctx.rotate(velAng);
      ctx.fillStyle = pr.color;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.ellipse(-pr.radius * 0.9, 0, pr.radius * 1.4, pr.radius * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = pr.color;
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, pr.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pr.accent;
      ctx.beginPath();
      ctx.arc(pr.radius * 0.18, 0, pr.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Detailed turret/structure/slingshot bolt with glowing trail & crisp highlight
      ctx.rotate(velAng);
      ctx.strokeStyle = pr.color;
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = pr.radius * 1.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-pr.radius * 1.8, 0);
      ctx.lineTo(0, 0);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = pr.color;
      ctx.strokeStyle = '#181a1c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, pr.radius * 1.25, pr.radius * 0.88, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pr.accent;
      ctx.beginPath();
      ctx.arc(pr.radius * 0.28, -pr.radius * 0.22, pr.radius * 0.34, 0, Math.PI * 2);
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
      const binding = getPlayerBinding(p.slot, this.lobby.playerCount);
      const isNecro = Boolean(CHARACTER_MAP[p.characterId].isNecromancer);
      const necroSums = isNecro ? this.getNecroWeaponTierSums(p) : null;
      const skullSum = necroSums?.skullSum ?? 0;
      const scytheSum = necroSums?.scytheSum ?? 0;
      const skullLv = this.getEffectiveNecroMasteryLv(skullSum);
      const scytheLv = this.getEffectiveNecroMasteryLv(scytheSum);
      const ironKeys = p.itemCounts['iron_gate_key'] ?? 0;
      const boneFlutes = p.itemCounts['bone_flute'] ?? 0;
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
        seeds: p.seeds,
        bagSeeds: p.bagSeeds,
        level: p.level,
        xp: p.xp,
        xpToNext: p.xpToNext,
        mechStage: p.mechStage,
        skyFlightActive: (p.skyFlightTimer ?? 0) > 0,
        skyFlightReady: Boolean(p.skyFlightReady),
        skyFlightTimer: p.skyFlightTimer ?? 0,
        gymStage: p.gymMuscleStage ?? 0,
        bannedIds: [...p.bannedIds],
        funAbilityId: p.funAbilityId,
        vsTeam: p.vsTeam,
        vsRoundWins: p.vsRoundWins,
        vsDraftLevelsRemaining: p.vsDraftLevelsRemaining,
        vsWeaponChoices: [...p.vsWeaponChoices],
        vsPickedWeapon: p.vsPickedWeapon,
        vsFunShopOffers: [...p.vsFunShopOffers],
        vsFunShopPicked: p.vsFunShopPicked,
        vsIsRoundWinner: p.vsIsRoundWinner,
        vsReady: p.vsReady,
        morphBossId: p.morphBossId ?? null,
        morphTimer: p.morphTimer ?? 0,
        morphDuration: p.morphDuration ?? 10.0,
        morphUsedThisWave: Boolean(p.morphUsedThisWave),
        fueled: (p.fueledTimer ?? 0) > 0,
        burning: (p.burnTimer ?? 0) > 0,
        doubleBurning: Boolean(p.burnIsDouble),
        cursed: (p.cursedTimer ?? 0) > 0,
        starMarked: (p.starMarkedTimer ?? 0) > 0,
        slagged: (p.slaggedTimer ?? 0) > 0,
        spored: (p.sporedTimer ?? 0) > 0,
        soulBound: (p.soulBoundTimer ?? 0) > 0,
        souls: p.souls ?? 0,
        totalSoulsEarned: p.totalSoulsEarned ?? 0,
        necroFamily: necroSums?.family ?? null,
        skullTierSum: skullSum,
        scytheTierSum: scytheSum,
        skullMasteryLv: skullLv,
        scytheMasteryLv: scytheLv,
        skullSummonCost: getNecroSummonCost('skull', skullLv, ironKeys),
        scytheSummonCost: getNecroSummonCost('scythe', scytheLv, ironKeys),
        necroSummonCap:
          this.lobby.mode === 'vs'
            ? 5
            : getNecroSummonCap(p.stats.soulbound ?? 0, boneFlutes),
        necroSummonCd: p.necroSummonCd ?? 0,
        activeSummonCount: this.realmSummons.filter((s) => s.ownerSlot === p.slot).length,
      };
    });

    const p0 = playerSnaps[0];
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
      level: p0 ? p0.level : this.level,
      xp: p0 ? p0.xp : this.xp,
      xpToNext: p0 ? p0.xpToNext : this.xpToNext,
      seeds: p0 ? p0.seeds : this.seeds,
      bagSeeds: p0 ? p0.bagSeeds : this.bagSeeds,
      totalKills: this.totalKills,
      bossHp: boss ? Math.max(0, Math.ceil(boss.hp)) : 0,
      bossMaxHp: boss ? Math.ceil(boss.maxHp) : 0,
      bossName: boss
        ? boss.kind === 'boss'
          ? boss.bossArchetypeId
            ? BOSS_ARCHETYPE_MAP[boss.bossArchetypeId].name
            : this.lobby.mode === 'blob_madness'
              ? 'King Blobfish'
              : this.lobby.mode === 'mirror_arena'
                ? 'The Prism Sovereign'
                : this.lobby.mode === 'junkyard'
                  ? 'The Old Mech'
                  : this.lobby.mode === 'gym'
                    ? 'Big Al'
                    : this.lobby.mode === 'graveyard'
                      ? 'Lord Sepulcher'
                      : DANGER_MAP[this.danger].bossName
          : 'Elite Brawler'
        : '',
      bossAttackLabel: boss && boss.kind === 'boss' ? boss.bossAttackLabel : '',
      bossPhase: boss && boss.kind === 'boss' ? ((boss.bossPhase ?? 1) as 1 | 2 | 3) : 1,
      bossShieldActive: Boolean(boss && boss.kind === 'boss' && (boss.bossShieldTimer ?? 0) > 0),
      players: playerSnaps,
      lobby: {
        mode: this.lobby.mode,
        vsFormat: this.lobby.vsFormat,
        playerCount: this.lobby.playerCount,
        danger: this.lobby.danger,
        slots: this.lobby.slots.map((s) => ({ ...s })),
        customTeams: [...this.lobby.customTeams] as [0 | 1, 0 | 1, 0 | 1, 0 | 1],
      },
      recentUnlocks: [...this.recentUnlocks],
      runTimeSec: this.runTimeSec,
      highestTierHeld,
      isNewBestWave: this.isNewBestWave,
      save: {
        ...this.save,
        unlockedCharacters: [...this.save.unlockedCharacters],
        bestWaves: { ...this.save.bestWaves },
        bestDangerByChar: { ...this.save.bestDangerByChar },
        bestWinBadgeByChar: { ...(this.save.bestWinBadgeByChar ?? {}) },
      },
      activeSaveSlot: this.activeSaveSlot,
      saveSlotSummaries: getSaveSlotSummaries(),
      toastText: this.toastText,
      vsRound: this.vsRound,
      vsMaxRounds: VS_MAX_ROUNDS,
      vsFormat: this.lobby.vsFormat,
      vsWinnerText: this.vsWinnerText,
      vsLastRoundWinners: [...this.vsLastRoundWinners],
      vsArenaScale: this.arenaScaleMult,
      inflationMult: getShopInflationMult(this.wave),
    });
  }

  // ---- 8 SIGNATURE EXPANSION: ULTRA-DETAILED RENDERERS ----

  private drawSignatureWorldEffects(ctx: CanvasRenderingContext2D) {
    this.drawSoulDrainTethers(ctx);
  }

  private drawSignatureCharacterOverlay(
    ctx: CanvasRenderingContext2D,
    p: PlayerState,
    def: CharacterDef,
    drawW: number,
    drawH: number,
    bs: number
  ) {
    const t = this.runTimeSec;

    switch (def.accessory.badgeType) {
      case 'conductor_vex': {
        // Golden treble halo + velvet tailcoat collar
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, -drawH * 0.48, 16 * bs, 5 * bs, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#312e81';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-drawW * 0.38, drawH * 0.08);
        ctx.lineTo(drawW * 0.38, drawH * 0.08);
        ctx.lineTo(drawW * 0.44, drawH * 0.42);
        ctx.lineTo(0, drawH * 0.24);
        ctx.lineTo(-drawW * 0.44, drawH * 0.42);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Bowtie
        ctx.fillStyle = '#e11d48';
        ctx.beginPath(); ctx.arc(0, drawH * 0.14, 4.5, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'necromancer': {
        // Detailed Graveyard Necromancer: tattered hooded shroud, bone pauldrons, skull clasp, glowing emerald eyes & floating soul lantern!
        // Shroud cape trim & tattered lower mantle
        ctx.fillStyle = '#1b2024';
        ctx.strokeStyle = '#2e3438';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-drawW * 0.48, drawH * 0.04);
        ctx.lineTo(drawW * 0.48, drawH * 0.04);
        ctx.lineTo(drawW * 0.56, drawH * 0.46);
        ctx.lineTo(drawW * 0.24, drawH * 0.34);
        ctx.lineTo(0, drawH * 0.48);
        ctx.lineTo(-drawW * 0.24, drawH * 0.34);
        ctx.lineTo(-drawW * 0.56, drawH * 0.46);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Emerald rune hem
        ctx.strokeStyle = 'rgba(62,232,155,0.6)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-drawW * 0.46, drawH * 0.36);
        ctx.lineTo(0, drawH * 0.42);
        ctx.lineTo(drawW * 0.46, drawH * 0.36);
        ctx.stroke();
        // Bone pauldrons on shoulders
        ctx.fillStyle = '#c9c2b2';
        ctx.strokeStyle = '#161a1e';
        ctx.lineWidth = 1.8;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(side * drawW * 0.42, drawH * 0.06, 9 * bs, 5.5 * bs, side * 0.35, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        }
        // Central skull clasp on cloak chest
        ctx.fillStyle = '#e7e2d5';
        ctx.beginPath();
        ctx.arc(0, drawH * 0.14, 5.2 * bs, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3ee89b';
        ctx.beginPath();
        ctx.arc(-1.8 * bs, drawH * 0.135, 1.3 * bs, 0, Math.PI * 2);
        ctx.arc(1.8 * bs, drawH * 0.135, 1.3 * bs, 0, Math.PI * 2);
        ctx.fill();
        // Pointed tattered grave hood with dark shadow cavity
        ctx.fillStyle = '#161a1e';
        ctx.strokeStyle = '#3ee89b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-drawW * 0.56, -drawH * 0.02);
        ctx.quadraticCurveTo(-drawW * 0.38, -drawH * 0.62, 0, -drawH * 0.78);
        ctx.quadraticCurveTo(drawW * 0.38, -drawH * 0.62, drawW * 0.56, -drawH * 0.02);
        ctx.quadraticCurveTo(0, -drawH * 0.24, -drawW * 0.56, -drawH * 0.02);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Glowing spectral emerald eyes peering from beneath hood
        ctx.fillStyle = '#9cf6d9';
        ctx.beginPath();
        ctx.ellipse(-6 * bs, -drawH * 0.16, 3.2 * bs, 2 * bs, -0.15, 0, Math.PI * 2);
        ctx.ellipse(6 * bs, -drawH * 0.16, 3.2 * bs, 2 * bs, 0.15, 0, Math.PI * 2);
        ctx.fill();
        // Orbiting miniature soul lantern
        const lx = drawW * 0.58;
        const ly = -drawH * 0.28 + Math.sin(t * 4.5 + p.slot) * 4;
        ctx.strokeStyle = '#2e3438';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(drawW * 0.44, -drawH * 0.06); ctx.lineTo(lx, ly - 5); ctx.stroke();
        ctx.fillStyle = '#3ee89b';
        ctx.beginPath(); ctx.arc(lx, ly, 4.4 * bs, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#9cf6d9';
        ctx.beginPath(); ctx.arc(lx, ly, 2.2 * bs, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case 'astra_scribe': {
        // Midnight scholar hat with brass armillary ring, crescent emblem & feather quill
        ctx.fillStyle = '#172554';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, -drawH * 0.24, drawW * 0.66, 6 * bs, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-drawW * 0.36, -drawH * 0.25);
        ctx.lineTo(0, -drawH * 0.68);
        ctx.lineTo(drawW * 0.36, -drawH * 0.25);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(0, -drawH * 0.38, drawW * 0.44, 5 * bs, -0.22, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath(); ctx.moveTo(8 * bs, -drawH * 0.38); ctx.quadraticCurveTo(22 * bs, -drawH * 0.72, 26 * bs, -drawH * 0.76); ctx.quadraticCurveTo(18 * bs, -drawH * 0.46, 10 * bs, -drawH * 0.34); ctx.fill();
        break;
      }
      case 'cinder_smith': {
        // Riveted volcanic smith helmet with glowing amber welding goggles & ember crest
        ctx.fillStyle = '#292524';
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, -drawH * 0.22, drawW * 0.48, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f97316';
        ctx.fillRect(-3.5 * bs, -drawH * 0.56, 7 * bs, drawH * 0.28);
        for (const gx of [-8, 8]) {
          ctx.fillStyle = '#fef08a';
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(gx * bs, -drawH * 0.26, 5.2 * bs, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        // Scorched leather apron chest plate
        ctx.fillStyle = '#7c2d12';
        ctx.fillRect(-drawW * 0.34, drawH * 0.06, drawW * 0.68, drawH * 0.28);
        break;
      }
      case 'myco_brewer': {
        // Sculptural glowing teal toadstool cap with coral & cream spots!
        ctx.fillStyle = '#fde68a';
        ctx.beginPath(); ctx.ellipse(0, -drawH * 0.22, drawW * 0.58, 7 * bs, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f766e';
        ctx.strokeStyle = '#042f2e';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-drawW * 0.66, -drawH * 0.22);
        ctx.quadraticCurveTo(0, -drawH * 0.88, drawW * 0.66, -drawH * 0.22);
        ctx.quadraticCurveTo(0, -drawH * 0.32, -drawW * 0.66, -drawH * 0.22);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5eead4'; ctx.beginPath(); ctx.arc(-10 * bs, -drawH * 0.42, 4.2 * bs, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(6 * bs, -drawH * 0.48, 4.8 * bs, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(14 * bs, -drawH * 0.34, 3 * bs, 0, Math.PI * 2); ctx.fill();
        break;
      }
    }
  }

  private drawSignatureHeldWeapon(ctx: CanvasRenderingContext2D, def: (typeof WEAPONS)[number], kick: number, tier: WeaponTier): boolean {
    const id = def.id;
    const tGlow = tier === 4 ? '#fde047' : tier === 3 ? '#38bdf8' : '#18181b';
    ctx.strokeStyle = tGlow;
    ctx.lineWidth = 2;
    switch (id) {
      case 'metronome_rapier':
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(4 + kick, -2, 34, 4); ctx.strokeRect(4 + kick, -2, 34, 4);
        ctx.beginPath(); ctx.arc(6 + kick, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        return true;
      case 'bass_trombone':
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(-4 + kick, -4, 24, 8); ctx.strokeRect(-4 + kick, -4, 24, 8);
        ctx.beginPath(); ctx.moveTo(18 + kick, -4); ctx.lineTo(30 + kick, -12); ctx.lineTo(30 + kick, 12); ctx.lineTo(18 + kick, 4); ctx.closePath();
        ctx.fill(); ctx.stroke();
        return true;
      case 'tesla_violin':
        ctx.fillStyle = '#7c3aed';
        ctx.beginPath(); ctx.ellipse(10 + kick, 0, 11, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde047'; ctx.fillRect(19 + kick, -1.8, 16, 3.6);
        return true;
      case 'grand_pipe_organ':
        for (let k = 0; k < 4; k++) {
          ctx.fillStyle = k % 2 === 0 ? '#eab308' : '#fef08a';
          ctx.fillRect(2 + kick + k * 5.5, -10 - k * 2, 4.5, 20 + k * 2);
          ctx.strokeRect(2 + kick + k * 5.5, -10 - k * 2, 4.5, 20 + k * 2);
        }
        return true;
      case 'skull_of_the_undead': {
        // Ultra-detailed horned ancient skull with glowing emerald jaw smoke flame!
        const pulse = 1 + Math.sin(this.runTimeSec * 7) * 0.08;
        ctx.save();
        ctx.translate(10 + kick, 0);
        // Spectral jade aura behind skull
        const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, 18 * pulse);
        sg.addColorStop(0, 'rgba(156,246,217,0.7)');
        sg.addColorStop(0.55, 'rgba(62,232,155,0.3)');
        sg.addColorStop(1, 'rgba(62,232,155,0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(0, 0, 18 * pulse, 0, Math.PI * 2); ctx.fill();
        // Swept obsidian-bone horns
        ctx.fillStyle = '#2e3438';
        ctx.strokeStyle = tier >= 3 ? '#3ee89b' : '#161a1e';
        ctx.lineWidth = 1.6;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(-2, side * 7);
          ctx.quadraticCurveTo(-10, side * 16, 4, side * 18);
          ctx.quadraticCurveTo(0, side * 11, 4, side * 7);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        }
        // Cranium & carved jaw teeth
        ctx.fillStyle = '#dcd5c7';
        ctx.strokeStyle = tier >= 4 ? '#3ee89b' : '#161a1e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(2, 0, 11, 9.5, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillRect(8, -5.5, 5.5, 11);
        ctx.strokeRect(8, -5.5, 5.5, 11);
        // Glowing emerald eye sockets & jaw wisps
        ctx.fillStyle = '#3ee89b';
        ctx.beginPath();
        ctx.ellipse(5, -3.6, 2.8, 2.2, 0.2, 0, Math.PI * 2);
        ctx.ellipse(5, 3.6, 2.8, 2.2, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#9cf6d9';
        ctx.beginPath();
        ctx.arc(16 + Math.sin(this.runTimeSec * 12) * 1.5, Math.sin(this.runTimeSec * 9) * 2, 3.2 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return true;
      }
      case 'the_scythe': {
        // Ultra-detailed curved bone-and-obsidian reaping scythe with jade rune tassel!
        ctx.save();
        ctx.translate(kick, 0);
        // Dark twisted shaft
        ctx.fillStyle = '#2e3438';
        ctx.strokeStyle = '#161a1e';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-10, -2.5, 42, 5, 2.5);
        ctx.fill(); ctx.stroke();
        // Bone collar wrap & jade gem pommel
        ctx.fillStyle = '#c9c2b2';
        ctx.fillRect(22, -4, 5.5, 8);
        ctx.strokeRect(22, -4, 5.5, 8);
        ctx.fillStyle = '#3ee89b';
        ctx.beginPath(); ctx.arc(-10, 0, 3.6, 0, Math.PI * 2); ctx.fill();
        // Sweeping obsidian + bone crescent blade
        ctx.fillStyle = '#1f262a';
        ctx.strokeStyle = '#3ee89b';
        ctx.lineWidth = tier >= 3 ? 2.4 : 1.8;
        ctx.beginPath();
        ctx.moveTo(27, -2);
        ctx.quadraticCurveTo(38, -22, 8, -25);
        ctx.quadraticCurveTo(25, -16, 22, -2);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Bright honed bone edge highlight
        ctx.strokeStyle = '#c9c2b2';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(22, -4);
        ctx.quadraticCurveTo(27, -16, 11, -23);
        ctx.stroke();
        // Floating emerald rune tassel hanging off collar
        ctx.strokeStyle = '#9cf6d9';
        ctx.lineWidth = 1.8;
        const sway = Math.sin(this.runTimeSec * 8) * 3;
        ctx.beginPath();
        ctx.moveTo(25, 4);
        ctx.quadraticCurveTo(22 + sway, 12, 16 + sway, 16);
        ctx.stroke();
        ctx.restore();
        return true;
      }
      case 'quill_of_comets':
        ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(2 + kick, 0); ctx.quadraticCurveTo(16 + kick, -12, 34 + kick, -2); ctx.quadraticCurveTo(16 + kick, 7, 2 + kick, 0); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(33 + kick, -1, 3.2, 0, Math.PI * 2); ctx.fill();
        return true;
      case 'astral_orrery':
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(15 + kick, 0, 12, 6, -0.35, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(15 + kick, 0, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(26 + kick, -4, 2.8, 0, Math.PI * 2); ctx.fill();
        return true;
      case 'forge_hammer':
        ctx.fillStyle = '#7c2d12'; ctx.fillRect(-4 + kick, -3, 28, 6);
        ctx.fillStyle = '#292524'; ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2.4;
        ctx.fillRect(18 + kick, -14, 15, 28); ctx.strokeRect(18 + kick, -14, 15, 28);
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(21 + kick, -8); ctx.lineTo(29 + kick, 0); ctx.lineTo(21 + kick, 9); ctx.stroke();
        return true;
      case 'anvil_rail_bellows':
        ctx.fillStyle = '#78350f'; ctx.fillRect(-4 + kick, -8, 12, 16);
        ctx.fillStyle = '#44403c'; ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
        ctx.fillRect(6 + kick, -8, 22, 16); ctx.strokeRect(6 + kick, -8, 22, 16);
        ctx.fillStyle = '#f97316'; ctx.fillRect(11 + kick, -4, 11, 8);
        ctx.fillStyle = '#292524'; ctx.fillRect(28 + kick, -7, 10, 4); ctx.fillRect(28 + kick, 3, 10, 4);
        return true;
      case 'spore_mortar':
        ctx.fillStyle = '#134e4a'; ctx.strokeStyle = '#042f2e'; ctx.lineWidth = 2.2;
        ctx.fillRect(-2 + kick, -8, 24, 16); ctx.strokeRect(-2 + kick, -8, 24, 16);
        ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(24 + kick, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(25 + kick, -3, 2.2, 0, Math.PI * 2); ctx.fill();
        return true;
      case 'mycelium_whip':
        ctx.fillStyle = '#78350f'; ctx.fillRect(-10 + kick, -3, 10, 6);
        ctx.strokeStyle = '#14b8a6'; ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.moveTo(0 + kick, 0); ctx.bezierCurveTo(10 + kick, -9, 22 + kick, 9, 34 + kick, 0); ctx.stroke();
        ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(34 + kick, 0, 4, 0, Math.PI * 2); ctx.fill();
        return true;
    }
    return false;
  }

  private drawSignatureProjectile(ctx: CanvasRenderingContext2D, pr: Projectile, velAng: number, t: number): boolean {
    const id = pr.weaponId;
    switch (id) {
      case 'bass_trombone':
        ctx.rotate(velAng);
        ctx.strokeStyle = pr.accent;
        ctx.lineWidth = 4;
        for (let k = 0; k < 2; k++) {
          ctx.beginPath();
          ctx.arc(-k * 9, 0, pr.radius + k * 4, -1.05, 1.05);
          ctx.stroke();
        }
        return true;
      case 'tesla_violin':
        ctx.fillStyle = '#c084fc';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(-3, 5, 6, 4.5, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(2, 4); ctx.lineTo(2, -10); ctx.lineTo(10, -7); ctx.stroke();
        return true;
      case 'grand_pipe_organ':
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.fillRect(-6, -12, 12, 24); ctx.strokeRect(-6, -12, 12, 24);
        return true;
      case 'skull_of_the_undead':
        ctx.rotate(velAng);
        ctx.fillStyle = '#9cf6d9'; ctx.strokeStyle = '#3ee89b'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, 8.5, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#161a1e'; ctx.beginPath(); ctx.arc(2.5, -1.5, 1.4, 0, Math.PI * 2); ctx.arc(2.5, 1.5, 1.4, 0, Math.PI * 2); ctx.fill();
        return true;
      case 'quill_of_comets':
        ctx.rotate(velAng);
        ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(-10, -5); ctx.lineTo(-4, 0); ctx.lineTo(-10, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(4, 0, 2.5, 0, Math.PI * 2); ctx.fill();
        return true;
      case 'astral_orrery':
        ctx.rotate(t * 12);
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(0, 0, 12, 5.5, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, 0, 7.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(11, 0, 2.5, 0, Math.PI * 2); ctx.fill();
        return true;
      case 'anvil_rail_bellows':
        ctx.rotate(velAng);
        ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#f97316'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, 0, 16, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        return true;
      case 'spore_mortar':
        ctx.rotate(t * 9);
        ctx.fillStyle = '#fb7185'; ctx.strokeStyle = '#042f2e'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde68a'; ctx.fillRect(-3.5, 0, 7, 6);
        ctx.fillStyle = '#5eead4'; ctx.beginPath(); ctx.arc(-4, -4, 2, 0, Math.PI * 2); ctx.arc(3, -5, 1.8, 0, Math.PI * 2); ctx.fill();
        return true;
    }
    return false;
  }

  // =========================================================================
  // FOUR-REALM EXPANSION: Dash Abilities, Summons, Weapons, Statuses & Combos
  // =========================================================================

  private triggerRealmDashAbility(
    p: PlayerState,
    ability: 'page_fold' | 'bellows_puff' | 'puff_hop',
    dx: number,
    dy: number,
    cdScale: number,
    baseDmg: number
  ) {
    soundEngine.playDodge();
    switch (ability) {
      case 'page_fold': {
        p.dashCooldown = Math.max(0.3, 3.2 / cdScale);
        p.dashCooldownTimer = p.dashCooldown;
        p.dashActiveTimer = 0.22;
        p.dashDirX = dx;
        p.dashDirY = dy;
        p.invulnTimer = Math.max(p.invulnTimer, 0.34);
        const r = 135 + (p.stats.starlight ?? 0) * 0.8;
        this.spawnRing(p.x, p.y, r, '#7dd3fc');
        this.spawnText(p.x, p.y - 36, 'PAGE FOLD!', '#fef08a', 14);
        if (this.lobby.mode === 'vs') {
          for (const opp of this.players) {
            if (!opp.alive || opp.vsTeam === p.vsTeam) continue;
            if (Math.hypot(opp.x - p.x, opp.y - p.y) <= r) {
              this.applyStarMarkedToPlayer(opp, 6.5, p.slot);
              this.checkPlayerStatusReactions(opp, p.slot);
            }
          }
        } else {
          for (const e of [...this.enemies]) {
            const d = Math.hypot(e.x - p.x, e.y - p.y);
            if (d <= r + e.radius) {
              this.applyStarMarkedToEnemy(e, 7.0 + (p.stats.starlight ?? 0) * 0.06, p.slot);
              if (e.kind !== 'boss' && d > 16) {
                e.vx += ((p.x - e.x) / d) * 240;
                e.vy += ((p.y - e.y) / d) * 240;
              }
            }
          }
        }
        break;
      }
      case 'bellows_puff': {
        p.dashCooldown = Math.max(0.35, 3.5 / cdScale);
        p.dashCooldownTimer = p.dashCooldown;
        p.dashActiveTimer = 0.22;
        p.dashDirX = dx;
        p.dashDirY = dy;
        p.invulnTimer = Math.max(p.invulnTimer, 0.28);
        const r = 130 + (p.stats.temper ?? 0) * 0.6;
        this.spawnRing(p.x, p.y, r, '#f97316');
        this.spawnText(p.x, p.y - 36, 'BELLOWS PUFF!', '#fdba74', 14);
        if (this.lobby.mode === 'vs') {
          for (const opp of this.players) {
            if (!opp.alive || opp.vsTeam === p.vsTeam) continue;
            if (Math.hypot(opp.x - p.x, opp.y - p.y) <= r) {
              this.applySlaggedToPlayer(opp, 6.0, p.slot);
              this.damageOpponentPlayer(p, opp, Math.round(baseDmg * 0.7), p.x, p.y, 0);
            }
          }
        } else {
          for (const e of [...this.enemies]) {
            if (Math.hypot(e.x - p.x, e.y - p.y) <= r + e.radius) {
              this.applySlaggedToEnemy(e, 6.0 + (p.stats.temper ?? 0) * 0.05, p.slot);
              this.damageEnemy(e, Math.round(baseDmg * 0.75), false, Math.atan2(e.y - p.y, e.x - p.x), 260, p.slot, 0, false);
            }
          }
        }
        break;
      }
      case 'puff_hop': {
        p.dashCooldown = Math.max(0.35, 3.4 / cdScale);
        p.dashCooldownTimer = p.dashCooldown;
        p.dashActiveTimer = 0.26;
        p.dashDirX = dx;
        p.dashDirY = dy;
        p.invulnTimer = Math.max(p.invulnTimer, 0.34);
        const r = 120 + (p.stats.mycelium ?? 0) * 0.7;
        this.spawnRing(p.x, p.y, r, '#2dd4bf');
        this.spawnText(p.x, p.y - 36, 'PUFF HOP!', '#99f6e4', 14);
        this.spawnRealmSummon(p, 'mushroom_turret', p.x, p.y, 1);
        if (this.lobby.mode === 'vs') {
          for (const opp of this.players) {
            if (!opp.alive || opp.vsTeam === p.vsTeam) continue;
            if (Math.hypot(opp.x - p.x, opp.y - p.y) <= r) {
              this.applySporedToPlayer(opp, 6.0, p.slot);
              this.checkPlayerStatusReactions(opp, p.slot);
            }
          }
        } else {
          for (const e of [...this.enemies]) {
            if (Math.hypot(e.x - p.x, e.y - p.y) <= r + e.radius) {
              this.applySporedToEnemy(e, 6.0 + (p.stats.mycelium ?? 0) * 0.06, p.slot);
            }
          }
        }
        break;
      }
    }
  }

  private getRealmSummonCap(p: PlayerState, group: 'undead' | 'fungal'): number {
    if (group === 'undead') {
      if (this.lobby.mode === 'vs') return 5;
      return getNecroSummonCap(p.stats.soulbound ?? 0, p.itemCounts['bone_flute'] ?? 0);
    }
    return Math.min(8, 3 + Math.floor((p.stats.mycelium ?? 0) / 18));
  }

  private spawnNecroSummon(
    p: PlayerState,
    kind: 'spectral_ghost' | 'skeleton_warrior',
    lv: 1 | 2 | 3 | 4 | 5 | 6,
    x: number,
    y: number
  ) {
    const cap = this.getRealmSummonCap(p, 'undead');
    const sameGroup = this.realmSummons.filter(
      (s) => s.ownerSlot === p.slot && s.kind !== 'mushroom_turret'
    );
    if (sameGroup.length >= cap) {
      sameGroup.sort((a, b) => a.life - b.life);
      const oldest = sameGroup[0];
      const idx = this.realmSummons.indexOf(oldest);
      if (idx !== -1) this.realmSummons.splice(idx, 1);
    }

    const sb = p.stats.soulbound ?? 0;
    const grimoire = p.itemCounts['sepulcher_grimoire'] ?? 0;
    const crown = p.itemCounts['crown_of_hollow_kings'] ?? 0;
    const fingerbone = p.itemCounts['mossy_fingerbone'] ?? 0;
    const lanternOil = p.itemCounts['lantern_oil'] ?? 0;
    const shroud = p.itemCounts['tattered_burial_shroud'] ?? 0;

    const lvMult = 1 + (lv - 1) * 0.48 + grimoire * 0.12 + crown * 0.22;
    const isGhost = kind === 'spectral_ghost';
    const baseHp = isGhost ? 58 + lv * 26 : 96 + lv * 38;
    const baseDmg = isGhost ? 13 + lv * 6 : 16 + lv * 7;
    const hp = Math.round(baseHp * lvMult + sb * 1.8 + shroud * 28);
    // Heavy 45% damage nerf (0.55x) across all Necromancer summon levels & abilities
    const dmg = Math.max(
      2,
      Math.round(
        (baseDmg + this.wave * 2.1 + sb * 0.55) *
          lvMult *
          (1 + fingerbone * 0.1 + lanternOil * (isGhost ? 0.12 : 0)) *
          GLOBAL_PLAYER_DMG_MULT *
          0.55
      )
    );
    const radius = isGhost ? 11 + lv * 3.4 : 12 + lv * 3.6;
    const maxLife = 16 + lv * 2.6 + shroud * 4;
    const pos = this.clampToArena(x, y, radius + 8);
    const tier: WeaponTier = (Math.min(4, Math.max(1, lv)) as WeaponTier);

    this.realmSummons.push({
      id: this.nextRealmSummonId++,
      kind,
      ownerSlot: p.slot,
      tier,
      necroFamily: isGhost ? 'skull' : 'scythe',
      evolutionLv: lv,
      shriekTimer: 2.8,
      leapTimer: 2.2,
      x: pos.x,
      y: pos.y,
      vx: 0,
      vy: 0,
      radius,
      hp,
      maxHp: hp,
      damage: dmg,
      range: isGhost ? 245 + lv * 22 : 42 + lv * 6,
      life: maxLife,
      maxLife,
      attackTimer: 0.25,
      attackCooldown: isGhost ? Math.max(0.45, 0.92 - lv * 0.08) : Math.max(0.38, 0.78 - lv * 0.07),
      angle: 0,
      phaseOffset: Math.random() * Math.PI * 2,
    });
    soundEngine.playSummonRise();
    this.spawnRing(pos.x, pos.y, 26 + lv * 6, isGhost ? '#3ee89b' : '#c9c2b2');
    for (let k = 0; k < 6 + lv * 2; k++) {
      const a = Math.random() * Math.PI * 2;
      this.particles.push({
        x: pos.x, y: pos.y,
        vx: Math.cos(a) * randRange(30, 85), vy: Math.sin(a) * randRange(30, 85) - 24,
        size: randRange(3, 6), color: isGhost ? '#9cf6d9' : '#c9c2b2', life: 0.48, maxLife: 0.48, shape: 'circle',
      });
    }
  }

  private spawnRealmSummon(
    p: PlayerState,
    kind: RealmSummon['kind'],
    x: number,
    y: number,
    tier: WeaponTier
  ) {
    if (kind === 'spectral_ghost' || kind === 'skeleton_warrior') {
      const lv = Math.min(5, Math.max(1, tier)) as 1 | 2 | 3 | 4 | 5;
      this.spawnNecroSummon(p, kind, lv, x, y);
      return;
    }
    const cap = this.getRealmSummonCap(p, 'fungal');
    const sameGroup = this.realmSummons.filter(
      (s) => s.ownerSlot === p.slot && s.kind === 'mushroom_turret'
    );
    if (sameGroup.length >= cap) {
      sameGroup.sort((a, b) => a.life - b.life);
      const oldest = sameGroup[0];
      const idx = this.realmSummons.indexOf(oldest);
      if (idx !== -1) this.realmSummons.splice(idx, 1);
    }
    const stat = p.stats.mycelium ?? 0;
    const tierMult = 1 + (tier - 1) * 0.42;
    const pos = this.clampToArena(x, y, 22);
    this.realmSummons.push({
      id: this.nextRealmSummonId++,
      kind: 'mushroom_turret',
      ownerSlot: p.slot,
      tier,
      x: pos.x,
      y: pos.y,
      vx: 0,
      vy: 0,
      radius: 15,
      hp: Math.round(75 * tierMult + stat * 1.4),
      maxHp: Math.round(75 * tierMult + stat * 1.4),
      damage: Math.round((12 + this.wave * 1.8 + stat * 0.45) * tierMult * GLOBAL_PLAYER_DMG_MULT),
      range: 210 + stat * 0.8,
      life: 14,
      maxLife: 14,
      attackTimer: 0.25,
      attackCooldown: 1.15,
      angle: 0,
      phaseOffset: Math.random() * Math.PI * 2,
    });
    soundEngine.playSummonRise();
    this.spawnRing(pos.x, pos.y, 28, '#2dd4bf');
  }

  private fireRealmWeapon(
    p: PlayerState,
    w: OwnedWeapon,
    def: (typeof WEAPONS)[number],
    wx: number,
    wy: number,
    target: { x: number; y: number; radius: number; enemy?: Enemy; player?: PlayerState },
    angle: number,
    baseDmg: number,
    isCrit: boolean,
    knockback: number,
    eff: ReturnType<typeof getEffectiveWeaponStats>
  ) {
    w.recoil = 6;
    if (def.id === 'skull_of_the_undead') {
      // Green-smoke life-drain tether from target enemy/rival straight into the skull jaw!
      const hearts = p.itemCounts['withered_heart'] ?? 0;
      const lantern = p.itemCounts['lantern_oil'] ?? 0;
      const drainDmg = Math.round(baseDmg * (1 + lantern * 0.14));
      soundEngine.playSignatureAbility('soul_drain');
      this.soulDrainTethers.push({
        fromX: target.x,
        fromY: target.y,
        toX: wx,
        toY: wy,
        targetEnemyId: target.enemy?.id,
        targetPlayerSlot: target.player?.slot,
        life: 0.65,
        maxLife: 0.65,
        color: '#3ee89b',
        isBoss: false,
        seed: Math.random() * 100,
      });
      if (target.enemy) {
        const e = target.enemy;
        e.witherTimer = Math.max(e.witherTimer ?? 0, 2.8);
        e.witherAmount = Math.min(1, (e.witherAmount ?? 0) + 0.24);
        e.witherSourceSlot = p.slot;
        this.damageEnemy(e, drainDmg, isCrit, angle, knockback * 0.4, p.slot, 0, true);
        if (Math.random() < 0.35 + hearts * 0.18) {
          this.healPlayer(p, 1 + Math.floor(hearts * 0.8), false);
        }
        // Subtle green smoke puff rising from withered victim
        for (let k = 0; k < 4; k++) {
          this.particles.push({
            x: e.x + randRange(-e.radius * 0.5, e.radius * 0.5),
            y: e.y + randRange(-e.radius * 0.4, e.radius * 0.2),
            vx: randRange(-18, 18),
            vy: randRange(-55, -24),
            size: randRange(3.5, 6.5),
            color: k % 2 === 0 ? '#3ee89b' : '#9cf6d9',
            life: 0.48,
            maxLife: 0.48,
            shape: 'circle',
          });
        }
        // Chain bonus secondary wither tether at higher tiers!
        if (w.tier >= 3) {
          const extra = this.enemies.find(
            (ot) => ot.hp > 0 && ot.id !== e.id && Math.hypot(ot.x - e.x, ot.y - e.y) <= 175
          );
          if (extra) {
            extra.witherTimer = Math.max(extra.witherTimer ?? 0, 2.4);
            extra.witherAmount = Math.min(1, (extra.witherAmount ?? 0) + 0.18);
            extra.witherSourceSlot = p.slot;
            this.damageEnemy(extra, Math.round(drainDmg * 0.65), false, 0, 0, p.slot, 0, true);
            this.soulDrainTethers.push({
              fromX: extra.x, fromY: extra.y, toX: wx, toY: wy,
              targetEnemyId: extra.id, life: 0.55, maxLife: 0.55, color: '#3ee89b', seed: Math.random() * 100,
            });
          }
        }
      } else if (target.player) {
        const opp = target.player;
        opp.witherTimer = Math.max(opp.witherTimer ?? 0, 2.4);
        opp.witherAmount = Math.min(1, (opp.witherAmount ?? 0) + 0.22);
        this.damageOpponentPlayer(p, opp, Math.max(4, Math.round(drainDmg * 0.72)), wx, wy, 0);
        if (Math.random() < 0.35 + hearts * 0.18) {
          this.healPlayer(p, 1 + hearts, false);
        }
      }
      // Also fire a quick spectral smoke orb so hit feedback feels snappy at all ranges
      this.projectiles.push({
        fromPlayer: true, ownerSlot: p.slot, fromEngineering: true,
        x: wx + Math.cos(angle) * 14, y: wy + Math.sin(angle) * 14,
        vx: Math.cos(angle) * 520, vy: Math.sin(angle) * 520,
        radius: 7.5, damage: Math.max(2, Math.round(drainDmg * 0.4)), life: 0.55,
        color: '#3ee89b', accent: '#9cf6d9', knockback: 25, bounces: 0, pierce: 0,
        aoeRadius: 0, chillDuration: 0, homing: true, crit: false, hitIds: new Set(), weaponId: def.id, weaponTier: w.tier,
      });
    } else if (def.id === 'quill_of_comets') {
      soundEngine.playShoot(false);
      const speed = def.projectileSpeed ?? 780;
      this.projectiles.push({
        fromPlayer: true, ownerSlot: p.slot,
        x: wx + Math.cos(angle) * 16, y: wy + Math.sin(angle) * 16,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        radius: 8.5, damage: baseDmg, life: def.range / speed + 0.35,
        color: '#38bdf8', accent: '#fef08a', knockback, bounces: 0, pierce: eff.pierce + 2,
        aoeRadius: 0, chillDuration: 0, crit: isCrit, hitIds: new Set(), weaponId: def.id, weaponTier: w.tier,
      });
    } else if (def.id === 'astral_orrery') {
      soundEngine.playShoot(false);
      const speed = def.projectileSpeed ?? 560;
      this.projectiles.push({
        fromPlayer: true, ownerSlot: p.slot,
        x: wx + Math.cos(angle) * 14, y: wy + Math.sin(angle) * 14,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        radius: 11, damage: baseDmg, life: 1.85,
        color: '#38bdf8', accent: '#fbbf24', knockback, bounces: eff.bounces + 3, pierce: 0,
        aoeRadius: 34, chillDuration: 0, crit: isCrit, hitIds: new Set(), weaponId: def.id, weaponTier: w.tier,
      });
    } else if (def.id === 'anvil_rail_bellows') {
      soundEngine.playShoot(true);
      this.screenShake = Math.max(this.screenShake, 4);
      const speed = def.projectileSpeed ?? 940;
      this.projectiles.push({
        fromPlayer: true, ownerSlot: p.slot,
        x: wx + Math.cos(angle) * 20, y: wy + Math.sin(angle) * 20,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        radius: 9.5, damage: baseDmg, life: def.range / speed + 0.2,
        color: '#f97316', accent: '#fef08a', knockback: knockback * 1.45, bounces: 0, pierce: eff.pierce + 3,
        aoeRadius: 38, chillDuration: 0, crit: isCrit, hitIds: new Set(), weaponId: def.id, weaponTier: w.tier,
      });
    } else if (def.id === 'spore_mortar') {
      soundEngine.playShoot(true);
      const speed = def.projectileSpeed ?? 440;
      this.projectiles.push({
        fromPlayer: true, ownerSlot: p.slot, fromEngineering: true,
        x: wx + Math.cos(angle) * 14, y: wy + Math.sin(angle) * 14,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        radius: 11, damage: baseDmg, life: Math.min(1.0, Math.hypot(target.x - wx, target.y - wy) / speed + 0.12),
        color: '#fb7185', accent: '#2dd4bf', knockback, bounces: 0, pierce: 0,
        aoeRadius: 72 + (p.stats.mycelium ?? 0) * 0.65, chillDuration: 0, crit: isCrit, hitIds: new Set(), weaponId: def.id, weaponTier: w.tier,
      });
      this.spawnRealmSummon(p, 'mushroom_turret', target.x, target.y, w.tier);
    }
  }

  private applyRealmProjectileStatusEnemy(pr: Projectile, e: Enemy) {
    if (pr.ownerSlot === -1) return;
    const owner = this.players[pr.ownerSlot];
    if (!owner) return;
    switch (pr.weaponId) {
      case 'skull_of_the_undead':
        e.witherTimer = Math.max(e.witherTimer ?? 0, 2.5);
        e.witherAmount = Math.min(1, (e.witherAmount ?? 0) + 0.16);
        e.witherSourceSlot = pr.ownerSlot;
        break;
      case 'quill_of_comets':
      case 'astral_orrery':
        this.applyStarMarkedToEnemy(e, 7.0 + (owner.stats.starlight ?? 0) * 0.06, pr.ownerSlot);
        break;
      case 'anvil_rail_bellows':
        this.applySlaggedToEnemy(e, 6.0 + (owner.stats.temper ?? 0) * 0.05, pr.ownerSlot);
        break;
      case 'spore_mortar':
        this.applySporedToEnemy(e, 6.5 + (owner.stats.mycelium ?? 0) * 0.06, pr.ownerSlot);
        break;
    }
  }

  private applyRealmProjectileStatusVs(pr: Projectile, opp: PlayerState, owner: PlayerState) {
    switch (pr.weaponId) {
      case 'skull_of_the_undead':
        opp.witherTimer = Math.max(opp.witherTimer ?? 0, 2.2);
        opp.witherAmount = Math.min(1, (opp.witherAmount ?? 0) + 0.14);
        break;
      case 'quill_of_comets':
      case 'astral_orrery':
        this.applyStarMarkedToPlayer(opp, 6.5, owner.slot);
        break;
      case 'anvil_rail_bellows':
        this.applySlaggedToPlayer(opp, 6.0, owner.slot);
        break;
      case 'spore_mortar':
        this.applySporedToPlayer(opp, 6.0, owner.slot);
        break;
    }
  }

  private applyCursedToEnemy(e: Enemy, dur: number, slot: PlayerSlotIndex) {
    e.cursedTimer = Math.max(e.cursedTimer ?? 0, dur);
    e.cursedOwnerSlot = slot;
    this.checkEnemyStatusReactions(e, slot);
  }
  private applyStarMarkedToEnemy(e: Enemy, dur: number, slot: PlayerSlotIndex) {
    e.starMarkedTimer = Math.max(e.starMarkedTimer ?? 0, dur);
    e.starMarkedOwnerSlot = slot;
    this.checkEnemyStatusReactions(e, slot);
  }
  private applySlaggedToEnemy(e: Enemy, dur: number, slot: PlayerSlotIndex) {
    e.slaggedTimer = Math.max(e.slaggedTimer ?? 0, dur);
    e.slaggedOwnerSlot = slot;
    this.checkEnemyStatusReactions(e, slot);
  }
  private applySporedToEnemy(e: Enemy, dur: number, slot: PlayerSlotIndex) {
    e.sporedTimer = Math.max(e.sporedTimer ?? 0, dur);
    e.sporedOwnerSlot = slot;
    this.checkEnemyStatusReactions(e, slot);
  }

  private applyCursedToPlayer(target: PlayerState, dur: number, slot: PlayerSlotIndex) {
    target.cursedTimer = Math.max(target.cursedTimer ?? 0, dur);
    target.cursedOwnerSlot = slot;
    this.checkPlayerStatusReactions(target, slot);
  }
  private applyStarMarkedToPlayer(target: PlayerState, dur: number, slot: PlayerSlotIndex) {
    target.starMarkedTimer = Math.max(target.starMarkedTimer ?? 0, dur);
    target.starMarkedOwnerSlot = slot;
    this.checkPlayerStatusReactions(target, slot);
  }
  private applySlaggedToPlayer(target: PlayerState, dur: number, slot: PlayerSlotIndex) {
    target.slaggedTimer = Math.max(target.slaggedTimer ?? 0, dur);
    target.slaggedOwnerSlot = slot;
    this.checkPlayerStatusReactions(target, slot);
  }
  private applySporedToPlayer(target: PlayerState, dur: number, slot: PlayerSlotIndex) {
    target.sporedTimer = Math.max(target.sporedTimer ?? 0, dur);
    target.sporedOwnerSlot = slot;
    this.checkPlayerStatusReactions(target, slot);
  }

  private checkEnemyStatusReactions(e: Enemy, triggerSlot: PlayerSlotIndex) {
    if (e.hp <= 0 || (e.reactionCooldown ?? 0) > 0) return;
    const owner = this.players[triggerSlot];
    const hasCursed = (e.cursedTimer ?? 0) > 0;
    const hasStar = (e.starMarkedTimer ?? 0) > 0;
    const hasSlag = (e.slaggedTimer ?? 0) > 0;
    const hasSpore = (e.sporedTimer ?? 0) > 0;
    const hasBurn = e.burnTimer > 0 || (e.fueledTimer ?? 0) > 0;
    const hasChill = e.chillTimer > 0;
    const hasConfuse = (e.confusedTimer ?? 0) > 0;
    const comboBase = Math.max(
      24,
      Math.round((34 + this.wave * 6 + ((owner?.stats.elementalDmg ?? 0) + (owner?.stats.soulbound ?? 0) * 0.4 + (owner?.stats.starlight ?? 0) * 0.4 + (owner?.stats.temper ?? 0) * 0.4 + (owner?.stats.mycelium ?? 0) * 0.4)) * GLOBAL_PLAYER_DMG_MULT)
    );

    const blast = (radius: number, color: string, label: string, dmgMult: number) => {
      e.reactionCooldown = 0.4;
      this.screenShake = Math.max(this.screenShake, 7);
      this.spawnRing(e.x, e.y, radius, color);
      this.spawnText(e.x, e.y - e.radius - 20, label, color, 14);
      const dmg = Math.round(comboBase * dmgMult);
      for (const ot of this.enemies) {
        if (ot.hp > 0 && Math.hypot(ot.x - e.x, ot.y - e.y) <= radius + ot.radius) {
          ot.hp -= dmg;
          ot.hitFlash = 0.14;
        }
      }
    };

    if (hasSlag && hasBurn) {
      e.slaggedTimer = 0;
      e.fueledTimer = 0;
      e.armorShred = Math.min(0.6, (e.armorShred ?? 0) + 0.15);
      soundEngine.playReactionCombo('meltdown');
      blast(130, '#fb923c', 'MELTDOWN!', 2.2);
    } else if (hasSlag && hasChill) {
      e.slaggedTimer = 0;
      e.chillTimer = 0;
      soundEngine.playReactionCombo('shatter');
      blast(125, '#9cf2ff', 'THERMAL SHATTER!', 2.1);
    } else if (hasSpore && hasBurn) {
      e.sporedTimer = 0;
      e.fueledTimer = 0;
      soundEngine.playReactionCombo('detonate');
      blast(140, '#fde047', 'SPORE DETONATION!', 2.0);
    } else if (hasSpore && hasCursed) {
      e.sporedTimer = 0;
      e.cursedTimer = 0;
      soundEngine.playReactionCombo('bloom');
      blast(115, '#5eead4', 'NECRO-BLOOM!', 1.5);
      if (owner) this.spawnRealmSummon(owner, Math.random() < 0.5 ? 'skeleton_warrior' : 'mushroom_turret', e.x, e.y, 2);
    } else if (hasCursed && hasStar) {
      e.cursedTimer = 0;
      e.starMarkedTimer = 0;
      soundEngine.playReactionCombo('soul_nova');
      blast(110, '#c4b5fd', 'SOUL NOVA!', 1.7);
      for (const ot of this.enemies) {
        if (ot.id !== e.id && ot.hp > 0 && Math.hypot(ot.x - e.x, ot.y - e.y) <= 260) {
          const a = Math.atan2(ot.y - e.y, ot.x - e.x);
          this.projectiles.push({
            fromPlayer: true, ownerSlot: triggerSlot,
            x: e.x, y: e.y, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520,
            radius: 8, damage: Math.round(comboBase * 0.9), life: 1.2,
            color: '#a78bfa', accent: '#fef08a', knockback: 60, bounces: 0, pierce: 0,
            aoeRadius: 0, chillDuration: 0, homing: true, crit: true, hitIds: new Set(), weaponId: 'quill_of_comets',
          });
        }
      }
    } else if (hasStar && hasChill) {
      e.starMarkedTimer = 0;
      soundEngine.playReactionCombo('comet_hail');
      e.chillTimer = Math.max(e.chillTimer, 4.0);
      blast(130, '#7dd3fc', 'COMET HAIL!', 1.9);
    } else if (hasCursed && hasBurn) {
      e.cursedTimer = 0;
      soundEngine.playReactionCombo('hellfire');
      this.applyBurnToEnemy(e, 5.0, Math.max(8, Math.round(comboBase * 0.35)), triggerSlot, 1);
      blast(120, '#f472b6', 'HELLFIRE WRAITH!', 1.8);
      if (owner) this.spawnRealmSummon(owner, 'spectral_ghost', e.x, e.y, 2);
    } else if (hasSpore && hasChill) {
      e.sporedTimer = 0;
      soundEngine.playReactionCombo('permafrost');
      e.chillTimer = Math.max(e.chillTimer, 4.5);
      blast(135, '#2dd4bf', 'PERMAFROST MOLD!', 1.6);
    } else if (hasStar && hasSlag) {
      e.starMarkedTimer = 0;
      e.slaggedTimer = 0;
      soundEngine.playReactionCombo('prism');
      blast(135, '#fef08a', 'SUPERNOVA PRISM!', 2.3);
      this.fireChainLightning(e.x, e.y, e, Math.round(comboBase * 1.1), 5, triggerSlot, '#7dd3fc', '#fbbf24');
    } else if (hasStar && hasBurn) {
      e.starMarkedTimer = 0;
      soundEngine.playReactionCombo('solar');
      blast(135, '#fde047', 'SOLAR FLARE!', 2.0);
    } else if (hasSpore && hasSlag) {
      e.sporedTimer = 0;
      e.slaggedTimer = 0;
      soundEngine.playReactionCombo('boiling');
      blast(130, '#34d399', 'BOILING SPORE!', 1.9);
    } else if (hasConfuse && (hasCursed || hasStar || hasSlag || hasSpore)) {
      e.confusedTimer = 0;
      soundEngine.playReactionCombo('mind_break');
      blast(125, '#f472b6', 'MIND-BREAK PULSE!', 1.9);
    }
  }

  private checkPlayerStatusReactions(target: PlayerState, triggerSlot: PlayerSlotIndex) {
    if (this.lobby.mode !== 'vs' || !target.alive || (target.reactionCooldown ?? 0) > 0) return;
    const owner = this.players[triggerSlot];
    if (!owner) return;
    const hasCursed = (target.cursedTimer ?? 0) > 0;
    const hasStar = (target.starMarkedTimer ?? 0) > 0;
    const hasSlag = (target.slaggedTimer ?? 0) > 0;
    const hasSpore = (target.sporedTimer ?? 0) > 0;
    const hasBurn = (target.burnTimer ?? 0) > 0 || (target.fueledTimer ?? 0) > 0;
    let label = '';
    let color = '#fef08a';
    if (hasSlag && hasBurn) { label = 'MELTDOWN!'; color = '#fb923c'; target.slaggedTimer = 0; }
    else if (hasSpore && hasBurn) { label = 'SPORE DETONATION!'; color = '#fde047'; target.sporedTimer = 0; }
    else if (hasCursed && hasStar) { label = 'SOUL NOVA!'; color = '#c4b5fd'; target.cursedTimer = 0; target.starMarkedTimer = 0; }
    else if (hasStar && hasSlag) { label = 'SUPERNOVA PRISM!'; color = '#fef08a'; target.starMarkedTimer = 0; target.slaggedTimer = 0; }
    else if (hasSpore && hasCursed) { label = 'NECRO-BLOOM!'; color = '#5eead4'; target.sporedTimer = 0; target.cursedTimer = 0; }
    if (!label) return;
    target.reactionCooldown = 0.55;
    this.spawnRing(target.x, target.y, 92, color);
    this.spawnText(target.x, target.y - 40, label, color, 14);
    soundEngine.playReactionCombo('prism');
    this.damageOpponentPlayer(owner, target, Math.round(18 + this.wave * 3), target.x, target.y, 0);
  }

  private updateRealmSummons(dt: number) {
    for (let i = this.realmSummons.length - 1; i >= 0; i--) {
      const s = this.realmSummons[i];
      const owner = this.players[s.ownerSlot];
      s.life -= dt;
      if (s.hitFlash && s.hitFlash > 0) s.hitFlash -= dt;
      if (!owner || !owner.alive || s.life <= 0 || s.hp <= 0) {
        // Sepulcher Grimoire & Censer of Echoes expiry soul detonation!
        if (owner && s.kind !== 'mushroom_turret') {
          const grim = owner.itemCounts['sepulcher_grimoire'] ?? 0;
          const censer = owner.itemCounts['censer_of_echoes'] ?? 0;
          if (grim > 0 || censer > 0) {
            const rad = 78 + censer * 18;
            this.spawnRing(s.x, s.y, rad, '#3ee89b');
            for (const e of this.enemies) {
              if (e.hp > 0 && Math.hypot(e.x - s.x, e.y - s.y) <= rad + e.radius) {
                this.damageEnemy(e, Math.max(10, Math.round(s.damage * (1.2 + grim * 0.25))), false, 0, 110, owner.slot, 0, true);
                this.applySoulBoundToEnemy(e, 3.2, owner.slot);
              }
            }
          }
        }
        this.realmSummons.splice(i, 1);
        continue;
      }

      // Check target priority: strongly prioritize Soul-Bound foes!
      let tx: number | null = null;
      let ty: number | null = null;
      let targetEnemy: Enemy | null = null;
      let targetPlayer: PlayerState | null = null;
      let targetIsSoulBound = false;
      let bestScore = Infinity;
      const maxRangeSq = 680 * 680;
      if (this.lobby.mode === 'vs') {
        for (const opp of this.players) {
          if (!opp.alive || opp.vsTeam === owner.vsTeam) continue;
          const d2 = distSq(s.x, s.y, opp.x, opp.y);
          if (d2 > maxRangeSq) continue;
          const isSb = (opp.soulBoundTimer ?? 0) > 0;
          const score = isSb ? d2 * 0.22 : d2;
          if (score < bestScore) { bestScore = score; tx = opp.x; ty = opp.y; targetPlayer = opp; targetIsSoulBound = isSb; }
        }
      } else {
        for (const e of this.enemies) {
          if (e.hp <= 0) continue;
          const d2 = distSq(s.x, s.y, e.x, e.y);
          if (d2 > maxRangeSq) continue;
          const isSb = (e.soulBoundTimer ?? 0) > 0;
          const score = isSb ? d2 * 0.22 : d2;
          if (score < bestScore) { bestScore = score; tx = e.x; ty = e.y; targetEnemy = e; targetIsSoulBound = isSb; }
        }
      }

      // Soul-Bound enemies grant +20% attack speed to all summons!
      s.attackTimer -= dt * (targetIsSoulBound ? 1.2 : 1);
      if (s.shriekTimer !== undefined) s.shriekTimer -= dt;
      if (s.leapTimer !== undefined) s.leapTimer -= dt;

      if (s.kind === 'mushroom_turret') {
        if (s.attackTimer <= 0) {
          s.attackTimer = s.attackCooldown;
          this.spawnRing(s.x, s.y, s.range * 0.48, '#2dd4bf');
          if ((owner.itemCounts['elder_puffball'] ?? 0) > 0) {
            for (const ally of this.players) {
              if (ally.alive && ally.vsTeam === owner.vsTeam && Math.hypot(ally.x - s.x, ally.y - s.y) <= s.range * 0.85) {
                this.healPlayer(ally, Math.max(2, Math.round(2 + (owner.stats.mycelium ?? 0) * 0.08)), false);
              }
            }
          }
          if (tx !== null && ty !== null) {
            const a = Math.atan2(ty - s.y, tx - s.x);
            this.projectiles.push({
              fromPlayer: true, ownerSlot: s.ownerSlot, fromEngineering: true,
              x: s.x, y: s.y - 6, vx: Math.cos(a) * 410, vy: Math.sin(a) * 410,
              radius: 7.5, damage: s.damage, life: 0.9,
              color: '#2dd4bf', accent: '#fb7185', knockback: 35, bounces: 0, pierce: 0,
              aoeRadius: 28, chillDuration: 0, crit: false, hitIds: new Set(), weaponId: 'spore_mortar',
            });
          }
        }
        continue;
      }

      const lv = s.evolutionLv ?? 1;
      const isGhost = s.kind === 'spectral_ghost';
      const moveSpeed = isGhost ? 200 + lv * 14 : 165 + lv * 16;

      if (tx !== null && ty !== null) {
        const d = Math.hypot(tx - s.x, ty - s.y);
        s.angle = Math.atan2(ty - s.y, tx - s.x);
        const stopDist = isGhost ? Math.min(185, s.range * 0.72) : 28 + lv * 2;
        if (d > stopDist) {
          s.x += Math.cos(s.angle) * moveSpeed * dt;
          s.y += Math.sin(s.angle) * moveSpeed * dt;
        }

        // Lv 3+ Ghost AoE Soul Shriek!
        if (isGhost && lv >= 3 && (s.shriekTimer ?? 0) <= 0 && d <= 220) {
          s.shriekTimer = Math.max(2.6, 4.4 - lv * 0.35);
          const sr = 85 + lv * 18;
          this.spawnRing(s.x, s.y, sr, '#3ee89b');
          if (this.lobby.mode === 'vs') {
            for (const opp of this.players) {
              if (!opp.alive || opp.vsTeam === owner.vsTeam) continue;
              if (Math.hypot(opp.x - s.x, opp.y - s.y) <= sr) {
                this.damageOpponentPlayer(owner, opp, Math.max(4, Math.round(s.damage * 0.7)), s.x, s.y, 0);
                this.applySoulBoundToPlayer(opp, 3.6, s.ownerSlot);
              }
            }
          } else {
            for (const e of [...this.enemies]) {
              if (e.hp > 0 && Math.hypot(e.x - s.x, e.y - s.y) <= sr + e.radius) {
                this.damageEnemy(e, Math.round(s.damage * (0.75 + lv * 0.08)), false, Math.atan2(e.y - s.y, e.x - s.x), 80, s.ownerSlot, 0, true);
                this.applySoulBoundToEnemy(e, 3.5, s.ownerSlot);
              }
            }
          }
        }

        // Lv 3+ Skeleton Warrior Leap Cleave!
        if (!isGhost && lv >= 3 && (s.leapTimer ?? 0) <= 0 && d > 55 && d <= 175) {
          s.leapTimer = Math.max(2.2, 3.8 - lv * 0.3);
          s.x += Math.cos(s.angle) * (d - 22);
          s.y += Math.sin(s.angle) * (d - 22);
          const cr = 54 + lv * 10;
          this.spawnRing(s.x, s.y, cr, '#c9c2b2');
          if (this.lobby.mode === 'vs') {
            if (targetPlayer && Math.hypot(targetPlayer.x - s.x, targetPlayer.y - s.y) <= cr) {
              this.damageOpponentPlayer(owner, targetPlayer, Math.max(5, Math.round(s.damage * 0.9)), s.x, s.y, 0);
            }
          } else {
            for (const e of [...this.enemies]) {
              if (e.hp > 0 && Math.hypot(e.x - s.x, e.y - s.y) <= cr + e.radius) {
                this.damageEnemy(e, Math.round(s.damage * 1.15), false, s.angle, 130, s.ownerSlot, 0, true);
              }
            }
          }
        }

        if (s.attackTimer <= 0 && d <= s.range + 26) {
          s.attackTimer = s.attackCooldown;
          if (isGhost) {
            const volley = lv >= 6 ? 4 : lv >= 5 ? 3 : lv >= 3 ? 2 : 1;
            for (let v = 0; v < volley; v++) {
              const spread = volley === 1 ? 0 : (v - (volley - 1) / 2) * 0.16;
              const a = s.angle + spread;
              this.projectiles.push({
                fromPlayer: true, ownerSlot: s.ownerSlot, fromEngineering: true,
                x: s.x, y: s.y, vx: Math.cos(a) * (490 + lv * 22), vy: Math.sin(a) * (490 + lv * 22),
                radius: 5.5 + lv * 0.85, damage: s.damage, life: 0.95,
                color: lv >= 6 ? '#d7ffef' : lv >= 4 ? '#9cf6d9' : '#3ee89b', accent: '#ffffff', knockback: 40, bounces: 0, pierce: lv >= 6 ? 2 : lv >= 4 ? 1 : 0,
                aoeRadius: lv >= 6 ? 34 : lv >= 5 ? 26 : 0, chillDuration: 0, homing: lv >= 4, crit: false, hitIds: new Set(), weaponId: 'skull_of_the_undead',
              });
            }
            if (targetIsSoulBound) {
              s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.08));
            }
          } else if (targetEnemy) {
            this.damageEnemy(targetEnemy, s.damage, lv >= 5 && Math.random() < (lv >= 6 ? 0.35 : 0.25), s.angle, 100 + lv * 14, s.ownerSlot, 0, true);
            if (lv >= 4) {
              // Cleave splash against nearby foes
              for (const ot of this.enemies) {
                if (ot.id !== targetEnemy.id && ot.hp > 0 && Math.hypot(ot.x - targetEnemy.x, ot.y - targetEnemy.y) <= (lv >= 6 ? 68 : 58) + lv * 7) {
                  this.damageEnemy(ot, Math.round(s.damage * 0.6), false, s.angle, 65, s.ownerSlot, 0, true);
                }
              }
            }
            if (targetIsSoulBound) {
              s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.12));
            }
          } else if (targetPlayer) {
            this.damageOpponentPlayer(owner, targetPlayer, Math.max(4, Math.round(s.damage * 0.65)), s.x, s.y, 0);
            if (targetIsSoulBound) {
              s.hp = Math.min(s.maxHp, s.hp + Math.round(s.maxHp * 0.1));
            }
          }
        }
      } else {
        const oa = this.runTimeSec * 1.45 + s.phaseOffset;
        const ox = owner.x + Math.cos(oa) * (66 + lv * 6);
        const oy = owner.y + Math.sin(oa) * (66 + lv * 6);
        s.x += (ox - s.x) * Math.min(1, dt * 4.5);
        s.y += (oy - s.y) * Math.min(1, dt * 4.5);
      }
      const cl = this.clampToArena(s.x, s.y, s.radius);
      s.x = cl.x;
      s.y = cl.y;
    }
  }

  private drawRealmSummons(ctx: CanvasRenderingContext2D) {
    const t = this.runTimeSec;
    for (const s of this.realmSummons) {
      const lv = s.evolutionLv ?? 1;
      const isGhost = s.kind === 'spectral_ghost';
      const bob = isGhost
        ? Math.sin(t * 5.2 + s.phaseOffset) * (4 + lv)
        : s.kind === 'mushroom_turret'
          ? 0
          : Math.abs(Math.sin(t * 7.5 + s.phaseOffset)) * (2.5 + lv * 0.4);
      ctx.save();
      ctx.translate(s.x, s.y - bob);
      const visScale = s.kind === 'mushroom_turret' ? 1 : getNecroSummonScale(lv);
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(
        0,
        (s.kind === 'mushroom_turret' ? s.radius * 0.7 : 13 * visScale) + bob,
        (s.kind === 'mushroom_turret' ? s.radius * 0.85 : 13 * visScale),
        s.kind === 'mushroom_turret' ? 5 : 4.2 + visScale * 2.1,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      if (s.kind === 'mushroom_turret') {
        ctx.fillStyle = '#fde68a'; ctx.strokeStyle = '#042f2e'; ctx.lineWidth = 2;
        ctx.fillRect(-5, 0, 10, 13); ctx.strokeRect(-5, 0, 10, 13);
        const pulse = 1 + Math.sin(t * 5 + s.phaseOffset) * 0.08;
        ctx.scale(pulse, pulse);
        ctx.fillStyle = '#0f766e'; ctx.beginPath(); ctx.arc(0, 1, 14, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(-5, -5, 2.8, 0, Math.PI * 2); ctx.arc(5, -4, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#5eead4'; ctx.beginPath(); ctx.arc(0, -9, 2.2, 0, Math.PI * 2); ctx.fill();
      } else if (isGhost) {
        // 6 VISIBLY EVOLVING SPECTRAL GHOST FORMS (1.0x → 3.5x: Pale Wisp → Grave Phantom → Lantern Wraith → Banshee Matron → Dread Revenant → Arch-Lich Phantom)
        ctx.scale(visScale, visScale);
        // Spectral aura halo grows with mastery level
        const gCol = lv >= 6 ? '#d7ffef' : lv >= 5 ? '#9cf6d9' : lv >= 3 ? '#3ee89b' : '#7ae5bc';
        const aura = ctx.createRadialGradient(0, -2, 2, 0, -2, 18 + lv * 3.2);
        aura.addColorStop(0, `rgba(156,246,217,${0.32 + lv * 0.05})`);
        aura.addColorStop(1, 'rgba(62,232,155,0)');
        ctx.fillStyle = aura;
        ctx.beginPath(); ctx.arc(0, -2, 18 + lv * 3.2, 0, Math.PI * 2); ctx.fill();

        // Lv 6 twin counter-rotating emerald soul-rings / Lv 5 single orbiting ring
        if (lv >= 5) {
          ctx.strokeStyle = lv >= 6 ? '#d7ffef' : '#9cf6d9';
          ctx.lineWidth = lv >= 6 ? 1.8 : 2;
          ctx.beginPath(); ctx.ellipse(0, -2, 22, 9, Math.sin(t * 2 + s.phaseOffset) * 0.35, 0, Math.PI * 2); ctx.stroke();
        }
        if (lv >= 6) {
          ctx.strokeStyle = '#3ee89b';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.ellipse(0, -3, 25, 10, -Math.sin(t * 2.4 + s.phaseOffset) * 0.45 + Math.PI * 0.25, 0, Math.PI * 2); ctx.stroke();
        }
        if (lv >= 4) {
          ctx.fillStyle = lv >= 6 ? 'rgba(20,38,34,0.68)' : 'rgba(46,52,56,0.55)';
          ctx.beginPath();
          ctx.moveTo(-14, -6); ctx.quadraticCurveTo(-24, 4, -18, 16); ctx.lineTo(18, 16); ctx.quadraticCurveTo(24, 4, 14, -6);
          ctx.closePath(); ctx.fill();
        }
        // Lv 6 extra outer tattered veil layer
        if (lv >= 6) {
          ctx.fillStyle = 'rgba(62,232,155,0.22)';
          ctx.beginPath();
          ctx.moveTo(-16, -9); ctx.quadraticCurveTo(-29, 3, -23, 19); ctx.lineTo(0, 14); ctx.lineTo(23, 19); ctx.quadraticCurveTo(29, 3, 16, -9);
          ctx.closePath(); ctx.fill();
        }

        // Translucent ragged shroud body
        ctx.globalAlpha = 0.82 + Math.min(0.16, lv * 0.025);
        ctx.fillStyle = lv >= 6 ? '#0f201c' : lv >= 5 ? '#1b2e28' : lv >= 4 ? '#243a35' : lv >= 3 ? '#2c4d44' : lv >= 2 ? '#59c99d' : '#9cf6d9';
        ctx.strokeStyle = gCol;
        ctx.lineWidth = lv >= 6 ? 2.1 : lv >= 4 ? 2.2 : 1.8;
        ctx.beginPath();
        ctx.arc(0, -4, 11, Math.PI, Math.PI * 2);
        ctx.lineTo(12, 10); ctx.lineTo(7, 6); ctx.lineTo(2, 13 + Math.sin(t * 10 + s.phaseOffset) * 2);
        ctx.lineTo(-3, 7); ctx.lineTo(-8, 12); ctx.lineTo(-12, 10);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Lv 2+ shoulder mantle / Lv 3+ hanging brass soul lantern
        if (lv >= 2) {
          ctx.strokeStyle = lv >= 6 ? '#d7ffef' : '#c9c2b2'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(0, -3, 12, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        }
        if (lv >= 3) {
          const lx = 13; const ly = 1 + Math.sin(t * 7 + s.phaseOffset) * 2;
          ctx.fillStyle = '#3ee89b'; ctx.strokeStyle = '#c9c2b2'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(lx, ly, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        // Lv 4+ banshee crown / Lv 6 Arch-Lich jagged bone-and-jade halo crown
        if (lv >= 4) {
          ctx.fillStyle = lv >= 6 ? '#d7ffef' : '#c9c2b2';
          ctx.beginPath();
          ctx.moveTo(-7, -13); ctx.lineTo(-5, -20); ctx.lineTo(-2, -14);
          ctx.lineTo(0, -23); ctx.lineTo(2, -14); ctx.lineTo(5, -20); ctx.lineTo(7, -13);
          ctx.closePath(); ctx.fill();
        }
        if (lv >= 6) {
          ctx.strokeStyle = '#3ee89b'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(0, -14, 13, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
          ctx.fillStyle = '#3ee89b';
          ctx.beginPath(); ctx.arc(0, -25, 2.3, 0, Math.PI * 2); ctx.fill();
        }
        // Glowing eyes
        ctx.fillStyle = lv >= 4 ? '#ffffff' : '#161a1e';
        ctx.beginPath(); ctx.arc(-3.5, -5, 2.2, 0, Math.PI * 2); ctx.arc(3.5, -5, 2.2, 0, Math.PI * 2); ctx.fill();
        if (lv >= 2) {
          ctx.fillStyle = lv >= 6 ? '#d7ffef' : '#9cf6d9';
          ctx.beginPath(); ctx.arc(-3.5, -5, 1.3, 0, Math.PI * 2); ctx.arc(3.5, -5, 1.3, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        // 6 VISIBLY EVOLVING SKELETON WARRIOR FORMS (1.0x → 3.5x: Risen Bone → Grave Soldier → Crypt Halberdier → Obsidian Knight → Bone Sovereign → Sepulcher Titan)
        ctx.scale(visScale, visScale);
        const facing = Math.cos(s.angle) < -0.1 ? -1 : 1;
        ctx.scale(facing, 1);

        // Lv 5 sovereign emerald mantle / Lv 6 towering dread cape / Lv 4 tattered obsidian cape
        if (lv >= 4) {
          ctx.fillStyle = lv >= 6 ? '#12181a' : lv >= 5 ? '#1b2024' : '#252d30';
          ctx.strokeStyle = lv >= 5 ? '#3ee89b' : '#2e3438';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-6, -2); ctx.lineTo(lv >= 6 ? -20 : -17, lv >= 6 ? 15 : 13); ctx.lineTo(-2, 10);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        // Ribcage torso & iron/obsidian armor plate
        ctx.fillStyle = lv >= 6 ? '#181e22' : lv >= 4 ? '#2e3438' : '#c9c2b2';
        ctx.strokeStyle = lv >= 5 ? '#3ee89b' : '#161a1e';
        ctx.lineWidth = 1.7;
        ctx.fillRect(-6, 1, 12, 10); ctx.strokeRect(-6, 1, 12, 10);

        // Lv 6 glowing emerald ribcage core & winged pauldrons
        if (lv >= 6) {
          ctx.fillStyle = '#3ee89b';
          ctx.beginPath(); ctx.arc(0, 6, 3.1, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#d7ffef';
          ctx.beginPath(); ctx.arc(0, 6, 1.4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#252d30'; ctx.strokeStyle = '#3ee89b'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(-5, -5); ctx.lineTo(-5, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(10, -2); ctx.lineTo(5, -5); ctx.lineTo(5, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        // Lv 2+ Buckler / Kite Shield
        if (lv >= 2) {
          ctx.fillStyle = lv >= 4 ? '#1e2428' : '#4a5258';
          ctx.strokeStyle = lv >= 5 ? '#3ee89b' : '#c9c2b2';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(-13, -1, 7, 12, 2.5);
          ctx.fill(); ctx.stroke();
        }

        // Skull head & jaw
        ctx.fillStyle = lv >= 6 ? '#f2ede2' : lv >= 5 ? '#e7e2d5' : '#dcd5c7';
        ctx.strokeStyle = lv >= 5 ? '#3ee89b' : '#161a1e';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, -6, 8.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Eyes
        ctx.fillStyle = lv >= 3 ? '#3ee89b' : '#161a1e';
        ctx.beginPath(); ctx.arc(-2.6, -6.5, 1.9, 0, Math.PI * 2); ctx.arc(2.6, -6.5, 1.9, 0, Math.PI * 2); ctx.fill();
        if (lv >= 6) {
          ctx.fillStyle = '#d7ffef';
          ctx.beginPath(); ctx.arc(-2.6, -6.5, 0.9, 0, Math.PI * 2); ctx.arc(2.6, -6.5, 0.9, 0, Math.PI * 2); ctx.fill();
        }

        // Lv 3+ Helm crest / Lv 5 Sovereign Horned Bone Crown / Lv 6 Twin-Horned Dread Crown
        if (lv >= 3 && lv < 5) {
          ctx.fillStyle = lv >= 4 ? '#2e3438' : '#525b61';
          ctx.beginPath(); ctx.arc(0, -8, 8.6, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (lv >= 5) {
          ctx.fillStyle = lv >= 6 ? '#d7ffef' : '#3ee89b';
          ctx.beginPath();
          ctx.moveTo(-7, -11); ctx.lineTo(lv >= 6 ? -12 : -9, lv >= 6 ? -24 : -20); ctx.lineTo(-3, -13);
          ctx.lineTo(0, lv >= 6 ? -26 : -22); ctx.lineTo(3, -13); ctx.lineTo(lv >= 6 ? 12 : 9, lv >= 6 ? -24 : -20); ctx.lineTo(7, -11);
          ctx.closePath(); ctx.fill();
          if (lv >= 6) {
            ctx.strokeStyle = '#3ee89b'; ctx.lineWidth = 1.2; ctx.stroke();
          }
        }

        // Evolving weapon: bone club -> grave sword -> halberd -> obsidian greatsword -> sovereign emerald scythe -> colossal titan scythe
        const sw = Math.sin(t * 9 + s.phaseOffset) * 0.14;
        ctx.save();
        ctx.translate(7, 2);
        ctx.rotate(sw);
        if (lv === 1) {
          ctx.fillStyle = '#c9c2b2'; ctx.strokeStyle = '#161a1e'; ctx.lineWidth = 1.6;
          ctx.fillRect(0, -10, 4, 14); ctx.strokeRect(0, -10, 4, 14);
        } else if (lv === 2) {
          ctx.fillStyle = '#94a3b8'; ctx.strokeStyle = '#161a1e'; ctx.lineWidth = 1.6;
          ctx.fillRect(1, -14, 3.8, 16); ctx.strokeRect(1, -14, 3.8, 16);
          ctx.fillStyle = '#c9c2b2'; ctx.fillRect(-3, 0, 11, 2.5);
        } else if (lv === 3) {
          ctx.fillStyle = '#525b61'; ctx.fillRect(1, -18, 3, 24);
          ctx.fillStyle = '#c9c2b2'; ctx.strokeStyle = '#161a1e'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(4, -18); ctx.lineTo(13, -12); ctx.lineTo(4, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (lv === 4) {
          ctx.fillStyle = '#1f262a'; ctx.strokeStyle = '#3ee89b'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(1, -22); ctx.lineTo(6, -16); ctx.lineTo(5, 2); ctx.lineTo(-1, 2); ctx.lineTo(-1, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (lv === 5) {
          ctx.fillStyle = '#161a1e'; ctx.strokeStyle = '#3ee89b'; ctx.lineWidth = 1.8;
          ctx.fillRect(0, -21, 3.2, 27);
          ctx.beginPath(); ctx.moveTo(2, -21); ctx.quadraticCurveTo(18, -19, 16, -3); ctx.quadraticCurveTo(11, -13, 2, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else {
          ctx.fillStyle = '#0f1417'; ctx.strokeStyle = '#9cf6d9'; ctx.lineWidth = 1.8;
          ctx.fillRect(0, -26, 3.8, 33);
          ctx.beginPath(); ctx.moveTo(2, -26); ctx.quadraticCurveTo(23, -22, 20, -2); ctx.quadraticCurveTo(13, -15, 2, -17); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#3ee89b'; ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.moveTo(4, -22); ctx.quadraticCurveTo(15, -19, 15, -8); ctx.stroke();
        }
        ctx.restore();
      }

      ctx.restore();
    }
  }

  private drawGraveyardScenery(ctx: CanvasRenderingContext2D) {
    const t = this.runTimeSec;
    const cx = this.arenaW / 2;
    const cy = this.arenaH / 2;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(ARENA_PADDING, ARENA_PADDING, this.arenaW - ARENA_PADDING * 2, this.arenaH - ARENA_PADDING * 2, 12);
    ctx.clip();

    // Subtle cobblestone crosspath meeting at a cursed stone circle
    ctx.fillStyle = '#22282c';
    ctx.fillRect(cx - 72, ARENA_PADDING, 144, this.arenaH - ARENA_PADDING * 2);
    ctx.fillRect(ARENA_PADDING, cy - 64, this.arenaW - ARENA_PADDING * 2, 128);
    ctx.fillStyle = '#2a3236';
    for (let x = ARENA_PADDING + 20; x < this.arenaW - ARENA_PADDING; x += 38) {
      ctx.fillRect(x, cy - 50 + ((x * 7) % 12), 26, 18);
      ctx.fillRect(x + 12, cy + 16 + ((x * 5) % 12), 24, 18);
    }

    // Center mossy stone seal ring
    ctx.strokeStyle = 'rgba(62,232,155,0.22)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, 118, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(201,194,178,0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 86, 0, Math.PI * 2); ctx.stroke();

    // Tall arched wrought-iron north gate silhouette
    ctx.strokeStyle = '#2e3438';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, ARENA_PADDING + 4, 88, Math.PI, Math.PI * 2, true);
    ctx.stroke();
    for (let gx = -72; gx <= 72; gx += 18) {
      ctx.beginPath();
      ctx.moveTo(cx + gx, ARENA_PADDING);
      ctx.lineTo(cx + gx, ARENA_PADDING + 34);
      ctx.stroke();
    }

    // Leaning headstones around edges
    const stones = [
      [cx - 380, cy - 230, -0.1], [cx + 390, cy - 220, 0.08], [cx - 420, cy + 190, 0.12],
      [cx + 410, cy + 200, -0.09], [cx - 210, cy - 255, 0.06], [cx + 225, cy + 245, -0.07],
    ];
    for (const [sx, sy, rot] of stones) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(rot);
      ctx.fillStyle = '#252d30';
      ctx.strokeStyle = '#101417';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-16, 18); ctx.lineTo(-16, -6); ctx.arc(0, -6, 16, Math.PI, Math.PI * 2); ctx.lineTo(16, 18); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(62,232,155,0.28)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 6); ctx.moveTo(-6, -6); ctx.lineTo(6, -6); ctx.stroke();
      ctx.restore();
    }

    // Corner gnarled bare trees & flickering emerald-amber lanterns
    const corners = [
      [ARENA_PADDING + 68, ARENA_PADDING + 68],
      [this.arenaW - ARENA_PADDING - 68, ARENA_PADDING + 68],
      [ARENA_PADDING + 68, this.arenaH - ARENA_PADDING - 68],
      [this.arenaW - ARENA_PADDING - 68, this.arenaH - ARENA_PADDING - 68],
    ];
    for (const [lx, ly] of corners) {
      const flick = 0.85 + Math.sin(t * 5.2 + lx) * 0.15;
      const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly, 96 * flick);
      lg.addColorStop(0, 'rgba(62,232,155,0.22)');
      lg.addColorStop(0.5, 'rgba(201,194,178,0.08)');
      lg.addColorStop(1, 'rgba(22,26,30,0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(lx, ly, 96 * flick, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2e3438';
      ctx.beginPath(); ctx.arc(lx, ly, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9cf6d9';
      ctx.beginPath(); ctx.arc(lx, ly, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    // Drifting low graveyard fog wisps
    ctx.fillStyle = 'rgba(156,246,217,0.045)';
    for (let k = 0; k < 5; k++) {
      const fx = ((t * 22 + k * 340) % (this.arenaW + 300)) - 150;
      const fy = ARENA_PADDING + 90 + (k * 130) % (this.arenaH - 180);
      ctx.beginPath();
      ctx.ellipse(fx, fy, 150, 40, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawLordSepulcherBoss(ctx: CanvasRenderingContext2D, e: Enemy, isFlash: boolean) {
    const t = this.runTimeSec;
    const r = e.radius;
    const phase = e.bossPhase ?? 1;
    const sway = Math.sin(t * 2.8) * 3;
    ctx.save();
    // Swirling green graveyard mist base
    const baseG = ctx.createRadialGradient(0, r * 0.4, 8, 0, r * 0.4, r * 1.45);
    baseG.addColorStop(0, phase >= 3 ? 'rgba(62,232,155,0.4)' : 'rgba(62,232,155,0.22)');
    baseG.addColorStop(1, 'rgba(22,26,30,0)');
    ctx.fillStyle = baseG;
    ctx.beginPath(); ctx.ellipse(0, r * 0.4, r * 1.45, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();

    // Tattered iron-and-slate burial robes
    ctx.fillStyle = isFlash ? '#ffffff' : '#1b2126';
    ctx.strokeStyle = phase >= 2 ? '#3ee89b' : '#2e3438';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.95);
    ctx.quadraticCurveTo(r * 1.12, -r * 0.15, r * 0.95, r * 0.85);
    ctx.lineTo(r * 0.48, r * 0.56);
    ctx.lineTo(r * 0.15, r * 0.94);
    ctx.lineTo(-r * 0.18, r * 0.6);
    ctx.lineTo(-r * 0.55, r * 0.92);
    ctx.lineTo(-r * 0.95, r * 0.85);
    ctx.quadraticCurveTo(-r * 1.12, -r * 0.15, 0, -r * 0.95);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Bone-trimmed shoulders & chest rib medallion
    ctx.fillStyle = isFlash ? '#ffffff' : '#c9c2b2';
    ctx.beginPath();
    ctx.ellipse(-r * 0.62, -r * 0.1, r * 0.34, r * 0.18, -0.3, 0, Math.PI * 2);
    ctx.ellipse(r * 0.62, -r * 0.1, r * 0.34, r * 0.18, 0.3, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Skull-crowned cowl
    ctx.fillStyle = isFlash ? '#ffffff' : '#dcd5c7';
    ctx.beginPath(); ctx.arc(0, -r * 0.34 + sway * 0.3, r * 0.44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Iron crown spikes
    ctx.fillStyle = '#3ee89b';
    ctx.beginPath();
    ctx.moveTo(-r * 0.38, -r * 0.62); ctx.lineTo(-r * 0.42, -r * 1.12); ctx.lineTo(-r * 0.16, -r * 0.72);
    ctx.lineTo(0, -r * 1.24); ctx.lineTo(r * 0.16, -r * 0.72);
    ctx.lineTo(r * 0.42, -r * 1.12); ctx.lineTo(r * 0.38, -r * 0.62);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Glowing jade eye sockets
    ctx.fillStyle = '#3ee89b';
    ctx.beginPath();
    ctx.ellipse(-r * 0.16, -r * 0.36 + sway * 0.3, r * 0.11, r * 0.08, -0.2, 0, Math.PI * 2);
    ctx.ellipse(r * 0.16, -r * 0.36 + sway * 0.3, r * 0.11, r * 0.08, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Brass Soul Lantern on left hand & Reaping Staff on right hand
    ctx.save();
    ctx.translate(-r * 0.92, sway);
    ctx.fillStyle = '#9cf6d9'; ctx.strokeStyle = '#c9c2b2'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(r * 0.9, -sway);
    ctx.strokeStyle = '#2e3438'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, r * 0.65); ctx.lineTo(0, -r * 0.85); ctx.stroke();
    ctx.fillStyle = '#1f262a'; ctx.strokeStyle = '#3ee89b'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.85); ctx.quadraticCurveTo(r * 0.65, -r * 0.8, r * 0.55, -r * 0.2); ctx.quadraticCurveTo(r * 0.28, -r * 0.6, 0, -r * 0.62);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  private drawSoulDrainTethers(ctx: CanvasRenderingContext2D) {
    if (this.soulDrainTethers.length === 0) return;
    const t = this.runTimeSec;
    ctx.save();
    for (const td of this.soulDrainTethers) {
      const ratio = clamp(td.life / td.maxLife, 0, 1);
      const dx = td.toX - td.fromX;
      const dy = td.toY - td.fromY;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / len;
      const ny = dx / len;
      const wave = Math.sin(t * 14 + td.seed) * 18;
      const cx1 = td.fromX + dx * 0.35 + nx * wave;
      const cy1 = td.fromY + dy * 0.35 + ny * wave;
      const cx2 = td.fromX + dx * 0.68 - nx * wave * 0.7;
      const cy2 = td.fromY + dy * 0.68 - ny * wave * 0.7;

      // Outer billowing green smoke ribbon
      ctx.globalAlpha = ratio * 0.42;
      ctx.strokeStyle = '#207552';
      ctx.lineWidth = td.isBoss ? 18 : 13;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(td.fromX, td.fromY);
      ctx.bezierCurveTo(cx1, cy1, cx2, cy2, td.toX, td.toY);
      ctx.stroke();

      // Core spectral emerald stream
      ctx.globalAlpha = ratio * 0.85;
      ctx.strokeStyle = td.color;
      ctx.lineWidth = td.isBoss ? 7 : 5;
      ctx.stroke();

      // Bright inner soul-thread filament
      ctx.strokeStyle = '#9cf6d9';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Flowing soul orbs traveling from victim into skull jaw!
      ctx.fillStyle = '#9cf6d9';
      for (let k = 0; k < 3; k++) {
        const u = (1 - ratio + k * 0.33) % 1;
        const mu = 1 - u;
        const px = mu * mu * mu * td.fromX + 3 * mu * mu * u * cx1 + 3 * mu * u * u * cx2 + u * u * u * td.toX;
        const py = mu * mu * mu * td.fromY + 3 * mu * mu * u * cy1 + 3 * mu * u * u * cy2 + u * u * u * td.toY;
        ctx.globalAlpha = ratio * 0.92;
        ctx.beginPath();
        ctx.arc(px, py, (td.isBoss ? 5.2 : 3.8) * (1 - u * 0.3), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawConstellationLinks(ctx: CanvasRenderingContext2D) {
    const marked = this.enemies.filter((e) => e.hp > 0 && (e.starMarkedTimer ?? 0) > 0);
    if (marked.length < 2) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.52)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 6]);
    ctx.lineDashOffset = -this.runTimeSec * 28;
    for (let i = 0; i < marked.length; i++) {
      for (let j = i + 1; j < marked.length; j++) {
        const a = marked[i];
        const b = marked[j];
        if (Math.hypot(b.x - a.x, b.y - a.y) <= 285) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  private drawRealmStatusCoatings(
    ctx: CanvasRenderingContext2D,
    r: number,
    cursed: boolean,
    starMarked: boolean,
    slagged: boolean,
    spored: boolean,
    seed: number,
    soulBound = false
  ) {
    const t = this.runTimeSec;
    ctx.save();
    if (soulBound) {
      // Spinning spectral emerald Soul-Bound sigil ring around enemy/rival
      ctx.strokeStyle = '#3ee89b';
      ctx.lineWidth = 2.8;
      ctx.globalAlpha = 0.88;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -t * 24 + seed;
      ctx.beginPath();
      ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      // Rising jade tether diamonds
      ctx.fillStyle = '#9cf6d9';
      for (let k = 0; k < 2; k++) {
        const a = t * 2.8 + seed + k * Math.PI;
        const ox = Math.cos(a) * (r + 7);
        const oy = Math.sin(a) * (r * 0.55) - 6;
        ctx.beginPath();
        ctx.moveTo(ox, oy - 4.5); ctx.lineTo(ox + 3.2, oy); ctx.lineTo(ox, oy + 4.5); ctx.lineTo(ox - 3.2, oy);
        ctx.closePath(); ctx.fill();
      }
    }
    if (slagged) {
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      for (let k = 0; k < 3; k++) {
        const a = t * 1.4 + seed + k * 2.1;
        ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (spored) {
      ctx.globalAlpha = 0.8;
      for (let k = 0; k < 4; k++) {
        const a = t * 2.2 + seed + k * 1.57;
        ctx.fillStyle = k % 2 === 0 ? '#2dd4bf' : '#fb7185';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * (r + 5), Math.sin(a) * (r * 0.7) - 3, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (cursed) {
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.ellipse(0, -r - 8, 9, 3.6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (starMarked) {
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.4;
      const y = -r - 14 + Math.sin(t * 6 + seed) * 2;
      ctx.beginPath();
      ctx.moveTo(0, y - 6); ctx.lineTo(2.2, y - 2); ctx.lineTo(6.5, y); ctx.lineTo(2.2, y + 2);
      ctx.lineTo(0, y + 6); ctx.lineTo(-2.2, y + 2); ctx.lineTo(-6.5, y); ctx.lineTo(-2.2, y - 2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
}
