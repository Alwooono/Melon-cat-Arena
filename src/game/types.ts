export type GamePhase =
  | 'TITLE'
  | 'PLAYING'
  | 'PAUSED'
  | 'BETWEEN_WAVES'
  | 'VICTORY'
  | 'GAME_OVER';

export type GameMode = 'standard' | 'blob_madness';

export type ArenaShape = 'standard' | 'cage' | 'meadow' | 'corridor' | 'circle' | 'pillars';

export type WeaponSetId =
  | 'melon'
  | 'seed'
  | 'splash'
  | 'blade'
  | 'heavy'
  | 'frost'
  | 'engineering'
  | 'arcane'
  | 'mechanical'
  | 'fire'
  | 'shadow';

export type CharacterId =
  // Starter Beginners (6 unlocked from the start)
  | 'melon_cat'
  | 'brawler_melon'
  | 'ranger_melon'
  | 'tank_melon'
  | 'sprinter_melon'
  | 'scout_melon'
  // Original 15 unlockables
  | 'juice_bomber'
  | 'rind_knight'
  | 'seed_sprinter'
  | 'juicer_mage'
  | 'vine_brawler'
  | 'golden_cat'
  | 'boss_hunter'
  | 'ghost_melon'
  | 'twin_seed'
  | 'vampire_melon'
  | 'glass_cannon'
  | 'pacifist_melon'
  | 'frost_melon'
  | 'hoarder_cat'
  | 'cosmic_melon'
  // Turn 3 batch (16)
  | 'mega_melon'
  | 'mini_melon'
  | 'cage_cat'
  | 'meadow_cat'
  | 'corridor_cat'
  | 'circle_cat'
  | 'split_lane_cat'
  | 'magnet_melon'
  | 'crit_lord'
  | 'glass_tank'
  | 'thorns_cat'
  | 'alchemist_cat'
  | 'splash_king'
  | 'time_melon'
  | 'twin_ring_cat'
  | 'chaos_melon'
  // Turn 4 Engineering cats (5)
  | 'grand_architect'
  | 'wrench_cat'
  | 'tinkerer_cat'
  | 'hive_keeper'
  | 'fortress_cat'
  // Turn 4 New-Stat cats (10: 2 each for Dodge, Thorns, Dash CD, Healing Bonus, Curse)
  | 'mirage_cat'
  | 'slipstream_cat'
  | 'cactus_melon'
  | 'iron_bramble'
  | 'blink_cat'
  | 'momentum_cat'
  | 'medic_melon'
  | 'bloom_cat'
  | 'hex_cat'
  | 'omen_melon'
  // Turn 5 Special Blob Madness reward
  | 'blobit';

export type WeaponId =
  // Original 12
  | 'seed_rifle'
  | 'water_balloon'
  | 'rind_slicer'
  | 'juice_smg'
  | 'melon_slingshot'
  | 'thorny_vine'
  | 'pulp_shotgun'
  | 'seed_mortar'
  | 'laser_cucumber'
  | 'watermelon_hammer'
  | 'frost_wand'
  | 'golden_minigun'
  // Engineering (3)
  | 'turret_wrench'
  | 'arc_coil'
  | 'drone_pod'
  // Arcane (2)
  | 'runic_orbiter'
  | 'prism_beam'
  // Mechanical (3)
  | 'sawblade_yoyo'
  | 'piston_crusher'
  | 'rivet_flak'
  // Fire (2)
  | 'dragon_pepper'
  | 'magma_ring'
  // Shadow (3)
  | 'void_scythe'
  | 'eclipse_dagger'
  | 'soul_lantern'
  // Blobit exclusive
  | 'volleyball';

export type StructureId =
  | 'mine_layer'
  | 'healing_fountain'
  | 'frost_totem'
  | 'bumper_pad'
  | 'magnet_spire';

export type ArchitectItemId =
  | 'arch_dual_barrel'
  | 'arch_cryo_coolant'
  | 'arch_overdrive_gyro'
  | 'arch_vampire_syphon'
  | 'arch_tesla_cap'
  | 'arch_mortar_mount'
  | 'arch_titanium_hull'
  | 'arch_piercing_cores'
  | 'arch_repair_bots'
  | 'arch_nuclear_core';

export type WeaponKind = 'ranged' | 'melee' | 'engineering';
export type WeaponTier = 1 | 2 | 3 | 4;
export type DangerLevel = 0 | 1 | 2 | 3 | 4 | 5;
export type PlayerSlotIndex = 0 | 1 | 2 | 3;

export interface PlayerStats {
  maxHp: number;
  hpRegen: number;
  damagePct: number;
  meleeDmg: number;
  rangedDmg: number;
  elementalDmg: number;
  attackSpeedPct: number;
  critChance: number;
  moveSpeedPct: number;
  armor: number;
  pickupRange: number;
  luck: number;
  harvest: number;
  bossDmgPct: number;
  lifeSteal: number;
  knockbackPct: number;
  aoeBonusPct: number;
  chillBonusPct: number;
  pierceBonus: number;
  // 5 new core stats (Turn 4)
  dodge: number;            // % chance to evade an incoming hit completely (cap 60%)
  thorns: number;           // flat damage reflected back when hit or grazed
  dashCooldownPct: number;  // % faster dash cooldown recovery (higher = shorter cooldown)
  healingBonusPct: number;  // % stronger regen, berries, fountain, and life steal
  curse: number;            // empowers cursed weapons/items & seed drops while edging up danger
}

export type StatKey = keyof PlayerStats;

export interface CharacterAccessory {
  hueRotate: number;
  saturate: number;
  brightness: number;
  rimColor: string;
  badgeType:
    | 'none'
    | 'brawler'
    | 'ranger'
    | 'tank_basic'
    | 'sprinter'
    | 'scout'
    | 'bomber'
    | 'knight'
    | 'bandana'
    | 'wizard'
    | 'leaf'
    | 'crown'
    | 'hunter'
    | 'ghost'
    | 'twin'
    | 'vampire'
    | 'glass'
    | 'pacifist'
    | 'frost'
    | 'hoarder'
    | 'halo'
    | 'mega'
    | 'mini'
    | 'cage'
    | 'meadow'
    | 'corridor'
    | 'circle'
    | 'pillars'
    | 'magnet'
    | 'crit'
    | 'tank'
    | 'thorns'
    | 'alchemist'
    | 'splash'
    | 'time'
    | 'ring'
    | 'chaos'
    | 'architect'
    | 'wrench'
    | 'tinkerer'
    | 'hive'
    | 'fortress'
    | 'mirage'
    | 'slipstream'
    | 'cactus'
    | 'bramble'
    | 'blink'
    | 'momentum'
    | 'medic'
    | 'bloom'
    | 'hex'
    | 'omen'
    | 'blobit';
}

export interface CharacterDef {
  id: CharacterId;
  name: string;
  tagline: string;
  startingWeapons: WeaponId[];
  maxWeapons: number;
  statMods: Partial<PlayerStats>;
  specialTitle: string;
  specialDescription: string;
  statHighlights: Array<{ text: string; tone: 'positive' | 'negative' | 'special' }>;
  unlockRequirement: string;
  unlockShort: string;
  accessory: CharacterAccessory;
  bodyScale?: number;
  arenaShape?: ArenaShape;
  onlyMelee?: boolean;
  hpCap?: number;
  disableRegen?: boolean;
  explodeOnHit?: boolean;
  chillOnHit?: boolean;
  doubleHarvestGrowth?: boolean;
  cheaperReroll?: boolean;
  extraCrateChance?: boolean;
  critMultOverride?: number;
  thornsReflectPct?: number;
  itemPriceMult?: number;
  weaponPriceMult?: number;
  allHitSplash?: boolean;
  waveDurationMult?: number;
  doubleBurstEvery?: number;
  chaosWaveShift?: boolean;
  globalMagnet?: boolean;
  // Turn 4 flags
  isArchitect?: boolean;
  turretDmgMult?: number;
  turretFireRateMult?: number;
  extraStructureCap?: number;
  structureDiscount?: boolean;
  freeStartStructure?: StructureId;
  dodgeCounterSpark?: boolean;
  dashShockwave?: boolean;
  dashSurge?: boolean;
  medicTeamAura?: boolean;
  overhealShield?: boolean;
  omenDeathBurst?: boolean;
  slimyTrail?: boolean;
}

export interface WeaponSetDef {
  id: WeaponSetId;
  name: string;
  color: string;
  bg: string;
  summary: string;
}

export interface ActiveSetBonus {
  id: WeaponSetId;
  name: string;
  color: string;
  count: number;
  bonusText: string;
  mods: Partial<PlayerStats>;
}

export interface WeaponTierStep {
  damage: number;
  cooldown: number;
  extraLabel: string;
}

export interface WeaponDef {
  id: WeaponId;
  name: string;
  kind: WeaponKind;
  sets: WeaponSetId[];
  tags: string[];
  baseDamage: number;
  cooldown: number;
  range: number;
  basePrice: number;
  color: string;
  accent: string;
  scalingStat: 'meleeDmg' | 'rangedDmg' | 'elementalDmg';
  scalingRatio: number;
  projectileSpeed?: number;
  pelletCount?: number;
  spread?: number;
  bounces?: number;
  pierce?: number;
  aoeRadius?: number;
  arcWidth?: number;
  chillDuration?: number;
  burnDuration?: number;
  burnDps?: number;
  homing?: boolean;
  boomerang?: boolean;
  chainCount?: number;
  beamInstant?: boolean;
  shadowEcho?: boolean;
  blinkStrike?: boolean;
  lifeDrain?: boolean;
  summonKind?: 'turret' | 'tesla_pylon' | 'drone';
  shockwaveRadius?: number;
  knockback: number;
  critMult: number;
  exclusiveTo?: CharacterId;
  shortDesc: string;
  upgradePath: [WeaponTierStep, WeaponTierStep, WeaponTierStep, WeaponTierStep];
}

export interface OwnedWeapon {
  uid: string;
  id: WeaponId;
  tier: WeaponTier;
  cooldownTimer: number;
  angle: number;
  recoil: number;
  swingProgress: number;
  swingDir: number;
  shotCounter: number;
}

export interface StructureDef {
  id: StructureId;
  name: string;
  basePrice: number;
  tier: WeaponTier;
  color: string;
  accent: string;
  radius: number;
  cooldown: number;
  shortDesc: string;
  detailDesc: string;
}

export type ArchitectStatKey =
  | 'damage'
  | 'fireRatePct'
  | 'range'
  | 'critChance'
  | 'aoeRadius'
  | 'pierce'
  | 'multiShot'
  | 'repairPulse';

export interface ArchitectTurretState {
  level: number;
  tier: WeaponTier;
  damage: number;
  fireRatePct: number;
  range: number;
  critChance: number;
  aoeRadius: number;
  pierce: number;
  multiShot: number;
  repairPulse: number;
  chainArcs: number;
  mortarCooldown: number;
  frostSlow: number;
  vampireHeal: number;
  hullShield: number;
  items: Record<string, number>;
}

export interface ArchitectItemDef {
  id: ArchitectItemId;
  name: string;
  tier: WeaponTier;
  basePrice: number;
  color: string;
  shortDesc: string;
  detailDesc: string;
  mods: Partial<
    Pick<
      ArchitectTurretState,
      | 'damage'
      | 'fireRatePct'
      | 'range'
      | 'critChance'
      | 'aoeRadius'
      | 'pierce'
      | 'multiShot'
      | 'repairPulse'
      | 'chainArcs'
      | 'frostSlow'
      | 'vampireHeal'
      | 'hullShield'
    >
  > & { unlockMortar?: boolean; bonusTier?: boolean };
}

export type ItemIconKey =
  | 'seed'
  | 'shield'
  | 'tea'
  | 'paw'
  | 'magnet'
  | 'claw'
  | 'dew'
  | 'shell'
  | 'clover'
  | 'spike'
  | 'whisker'
  | 'fang'
  | 'berry'
  | 'coin'
  | 'crown'
  | 'zap'
  | 'frost'
  | 'bomb'
  | 'reactor'
  | 'vault'
  | 'chalice'
  | 'overclock'
  | 'feather'
  | 'boot'
  | 'thorn'
  | 'potion'
  | 'skull'
  | 'gear'
  | 'flame'
  | 'moon'
  | 'gem'
  | 'prism'
  | 'heart_shield'
  | 'wrench'
  | 'idol'
  | 'phantom';

export interface PassiveItemDef {
  id: string;
  name: string;
  basePrice: number;
  tier: WeaponTier; // Single fixed rarity per item! Tier IV is EXCLUSIVELY the 10 scaling items.
  color: string;
  icon: ItemIconKey;
  shortDesc: string;
  detailDesc: string;
  scalingKey?:
    | 'rind_reactor'
    | 'seed_vault'
    | 'blood_chalice'
    | 'overclock_juice'
    | 'crown_of_seeds'
    | 'phantom_core'
    | 'briar_heart'
    | 'hex_idol'
    | 'blueprint_core'
    | 'vital_prism';
  statMods: Partial<PlayerStats>;
}

export interface UpgradeChoice {
  id: string;
  stat: StatKey | ArchitectStatKey;
  label: string;
  amount: number;
  tier: WeaponTier;
  displayValue: string;
  accentColor: string;
  isTurretUpgrade?: boolean;
}

export interface ShopOffer {
  uid: string;
  kind: 'weapon' | 'item' | 'structure' | 'architect_item';
  refId: string;
  tier: WeaponTier;
  price: number;
  locked: boolean;
  purchased: boolean;
}

export interface DangerDef {
  level: DangerLevel;
  name: string;
  enemyHpMult: number;
  enemyDmgMult: number;
  enemySpeedMult: number;
  spawnRateMult: number;
  eliteWaves: number[];
  doubleFinalBoss: boolean;
  exclusiveEnemyName: string;
  exclusiveEnemyDesc: string;
  bossName: string;
  bossSignature: string;
  summary: string;
}

export interface PlayerBindingInfo {
  slot: PlayerSlotIndex;
  label: string;
  moveKeys: string;
  dashKey: string;
  color: string;
}

export interface PlayerHudSnapshot {
  slot: PlayerSlotIndex;
  label: string;
  color: string;
  moveKeys: string;
  dashKey: string;
  characterId: CharacterId;
  hp: number;
  maxHp: number;
  shieldHp: number;
  alive: boolean;
  kills: number;
  damageTaken: number;
  dashReadyPct: number;
  stats: PlayerStats;
  maxWeapons: number;
  weapons: Array<{ uid: string; id: WeaponId; tier: WeaponTier }>;
  activeSets: ActiveSetBonus[];
  items: Record<string, number>;
  structures: Record<string, number>;
  architectTurret: ArchitectTurretState | null;
  pendingLevelUps: number;
  levelUpChoices: UpgradeChoice[];
  levelUpRerollCost: number;
  shopOffers: ShopOffer[];
  shopRerollCost: number;
  tempWaveMeleeBonus: number;
  vampireHpGained: number;
  bodyScale: number;
  dodgesCount: number;
}

export type SaveSlotIndex = 0 | 1 | 2;

export interface SaveSlotSummary {
  slot: SaveSlotIndex;
  unlockedCount: number;
  maxDangerUnlocked: DangerLevel;
  totalKills: number;
  totalWins: number;
}

export interface SaveData {
  unlockedCharacters: CharacterId[];
  maxDangerUnlocked: DangerLevel;
  bestWaves: Partial<Record<CharacterId, number>>;
  bestDangerByChar: Partial<Record<CharacterId, number>>;
  totalKills: number;
  totalSeeds: number;
  totalWins: number;
  totalDamageTaken: number;
  totalBossesDefeated: number;
  totalHealed: number;
  tierFourMerges: number;
  meleeOnlyBestWave: number;
  frostKills: number;
  bestLevel: number;
  maxTier2Weapons: number;
  survivedLowHpWave: boolean;
  highSpeedReached: boolean;
  tier4ItemsBought: number;
  // Turn 4 harder progression metrics
  engineeringKills: number;
  structuresBought: number;
  dodgesTriggered: number;
  thornsDamageDealt: number;
  totalDashes: number;
  cursedWaveReached: number;
  architectBestWave: number;
  blobMadnessCleared: boolean;
  // Separate audio flags
  musicMuted: boolean;
  sfxMuted: boolean;
  muted: boolean;
  lastPlayerCount: 1 | 2 | 3 | 4;
  lastDanger: DangerLevel;
  lastSlotCharacters: [CharacterId, CharacterId, CharacterId, CharacterId];
  lastSlotWeapons: [WeaponId | null, WeaponId | null, WeaponId | null, WeaponId | null];
}

export interface UnlockEvent {
  kind: 'character' | 'danger';
  id: string;
  name: string;
  reason: string;
}

export interface LobbyConfig {
  mode: GameMode;
  playerCount: 1 | 2 | 3 | 4;
  danger: DangerLevel;
  slots: Array<{
    characterId: CharacterId;
    startingWeapon: WeaponId | null;
  }>;
}

export interface ArenaObstacle {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  mode: GameMode;
  playerCount: 1 | 2 | 3 | 4;
  danger: DangerLevel;
  arenaShape: ArenaShape;
  wave: number;
  maxWaves: number;
  isEndless: boolean;
  isBossWave: boolean;
  waveTimeLeft: number;
  waveDuration: number;
  level: number;
  xp: number;
  xpToNext: number;
  seeds: number;
  bagSeeds: number;
  totalKills: number;
  bossHp: number;
  bossMaxHp: number;
  bossName: string;
  bossAttackLabel: string;
  players: PlayerHudSnapshot[];
  lobby: LobbyConfig;
  recentUnlocks: UnlockEvent[];
  runTimeSec: number;
  highestTierHeld: number;
  isNewBestWave: boolean;
  save: SaveData;
  activeSaveSlot: SaveSlotIndex;
  saveSlotSummaries: [SaveSlotSummary, SaveSlotSummary, SaveSlotSummary];
  toastText: string | null;
}
