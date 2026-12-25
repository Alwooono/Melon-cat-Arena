export type GamePhase =
  | 'TITLE'
  | 'PLAYING'
  | 'PAUSED'
  | 'BETWEEN_WAVES'
  | 'VS_DRAFT_LEVELS'
  | 'VS_DRAFT_WEAPON'
  | 'VS_CARNIVAL_SHOP'
  | 'VS_END'
  | 'VICTORY'
  | 'GAME_OVER';

export type GameMode =
  | 'standard'
  | 'blob_madness'
  | 'mirror_arena'
  | 'junkyard'
  | 'gym'
  | 'graveyard'
  | 'vs'
  | 'boss_rush';

export type VsMatchFormat = 'brawl' | '2v1' | '2v2' | '3v1';

export type WinBadgeId =
  | 'd0'
  | 'd1'
  | 'd2'
  | 'd3'
  | 'd4'
  | 'd5'
  | 'blob_madness'
  | 'mirror_arena'
  | 'junkyard'
  | 'gym'
  | 'graveyard'
  | 'boss_rush';

export type BossArchetypeId =
  | 'melon_monarch'
  | 'bramble_king'
  | 'cinder_sovereign'
  | 'storm_conductor'
  | 'eclipse_warden'
  | 'abyssal_apex'
  | 'king_blobfish'
  | 'prism_sovereign'
  | 'old_mech'
  | 'big_al'
  | 'lord_sepulcher'
  | 'chrono_rind';

export interface BossArchetypeDef {
  id: BossArchetypeId;
  name: string;
  radius: number;
  hpMult: number;
  speed: number;
  accentColor: string;
  signature: string;
  musicTrack: 'boss' | 'big_al' | 'chrono_rind' | 'grave_boss';
  dangerOrigin?: DangerLevel;
  modeOrigin?: 'blob_madness' | 'mirror_arena' | 'junkyard' | 'gym' | 'graveyard' | 'boss_rush';
}

export type ArenaShape =
  | 'standard'
  | 'cage'
  | 'meadow'
  | 'corridor'
  | 'circle'
  | 'pillars'
  | 'mirror_maze'
  | 'junkyard'
  | 'gym'
  | 'graveyard'
  | 'colosseum'
  | 'boss_rush';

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
  | 'shadow'
  | 'mystery'
  | 'support'
  | 'symphony'
  | 'necromancy'
  | 'celestial'
  | 'forge'
  | 'fungal';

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
  | 'blobit'
  // Turn 7 Bonus characters
  | 'hypersonic'
  | 'phantasm'
  | 'new_mech'
  // Turn 8 Bonus character
  | 'gym_bro_cat'
  // Turn 9 VS Mode reward
  | 'trickster'
  // Turn 10 Boss Rush reward
  | 'final_melon'
  // New Challenge-unlock characters
  | 'fuel_technician'
  | 'forest_burner'
  | 'brewster'
  // Signature Expansion (preserved)
  | 'conductor_vex'
  // Realm Expansion characters (preserved: Astra-Scribe, Cinder-Smith, Myco-Brewer)
  | 'astra_scribe'
  | 'cinder_smith'
  | 'myco_brewer'
  // New Graveyard Summoner (unlocked by beating The Graveyard bonus map)
  | 'necromancer';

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
  | 'volleyball'
  // Trickster exclusive
  | 'deck_of_cards'
  // New exclusives: Fuel Technician, Forest Burner, Brewster (4 potions)
  | 'can_of_gasoline'
  | 'flamethrower'
  | 'healing_potion'
  | 'acid_flask'
  | 'frost_vial'
  | 'volatile_brew'
  // Conductor Vex (4 Symphony exclusive shop)
  | 'metronome_rapier'
  | 'bass_trombone'
  | 'tesla_violin'
  | 'grand_pipe_organ'
  // Realm Expansion exclusive weapons (preserved: Astra-Scribe, Cinder-Smith, Myco-Brewer)
  | 'quill_of_comets'
  | 'astral_orrery'
  | 'forge_hammer'
  | 'anvil_rail_bellows'
  | 'spore_mortar'
  | 'mycelium_whip'
  // Necromancer mutually exclusive weapons
  | 'skull_of_the_undead'
  | 'the_scythe';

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
  | 'arch_nuclear_core'
  // 5 new common balanced Architect items
  | 'arch_brass_bolts'
  | 'arch_rubber_mounts'
  | 'arch_sight_glass'
  | 'arch_patch_kit'
  | 'arch_copper_winding';

export type FunAbilityId =
  | 'confetti_blink'
  | 'pie_toss'
  | 'bouncy_balloon'
  | 'banana_peel'
  | 'sparkler_spin'
  | 'springboard_slam'
  | 'trick_mirror_clone'
  | 'firework_volley'
  | 'cannonball_meteor'
  | 'big_top_timestop';

export interface FunAbilityDef {
  id: FunAbilityId;
  name: string;
  tier: 2 | 3 | 4;
  cooldown: number;
  color: string;
  shortDesc: string;
  detailDesc: string;
  icon: 'confetti' | 'pie' | 'balloon' | 'banana' | 'sparkler' | 'spring' | 'mirror' | 'rocket' | 'meteor' | 'clock';
}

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
  dodge: number;            // % chance to evade an incoming hit completely (cap 40%)
  thorns: number;           // flat damage reflected back when hit or grazed
  dashCooldownPct: number;  // % faster dash cooldown recovery (higher = shorter cooldown)
  healingBonusPct: number;  // % stronger regen, berries, fountain, and life steal
  curse: number;            // empowers cursed weapons/items & seed drops while edging up danger
  // Exclusive to Trickster
  confusion: number;        // % chance on hit to make enemies wander in random directions
  // Exclusive to Realm Expansion & Necromancer characters
  soulbound: number;        // Necromancer: empowers spectral ghosts & skeleton warriors
  starlight: number;        // Astra-Scribe: widens constellation range, rune duration & burst dmg
  temper: number;           // Cinder-Smith: boosts Slag armor-shred, burst dmg & forge heat
  mycelium: number;         // Myco-Brewer: grows spore cloud radius, spread chance & shroom dmg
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
    | 'blobit'
    | 'hypersonic'
    | 'phantasm'
    | 'new_mech'
    | 'gym_bro_cat'
    | 'trickster'
    | 'final_melon'
    | 'fuel_technician'
    | 'forest_burner'
    | 'brewster'
    | 'conductor_vex'
    | 'astra_scribe'
    | 'cinder_smith'
    | 'myco_brewer'
    | 'necromancer';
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
  // Turn 7 flags
  burningTrail?: boolean;
  illusionBurst?: boolean;
  isNewMech?: boolean;
  // Turn 8 flags
  gymMuscle?: boolean;
  // Turn 9 flags
  isTrickster?: boolean;
  shopPriceMult?: number;
  arenaScaleMod?: number; // e.g. +0.16 larger, -0.14 smaller — stacks across multiplayer!
  // Turn 10 flags
  isFinalMelon?: boolean;
  // New character flags
  isFuelTechnician?: boolean;
  isForestBurner?: boolean;
  isBrewster?: boolean;
  // Expansion & Necromancer flags
  isExclusiveShop?: boolean;
  dashAbility?: 'drop_beat' | 'page_fold' | 'bellows_puff' | 'puff_hop' | 'soul_summon';
  isNecromancer?: boolean;
  exclusiveShopTheme?: 'graveyard' | 'starlight' | 'forge' | 'fungal';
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
  isFireWeapon?: boolean;
  isFuelPour?: boolean;
  fixedCooldown?: boolean;
  allyHealPct?: number;
  isPotion?: boolean;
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
  maxCount?: number;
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
  | 'phantom'
  | 'cards'
  | 'mask'
  | 'dice'
  | 'gasoline'
  | 'flask'
  | 'vial'
  | 'brew'
  | 'heart_drop'
  | 'note'
  | 'scroll'
  | 'baton'
  | 'crane'
  | 'blade'
  | 'foil'
  | 'compass'
  | 'ink'
  | 'pearl'
  | 'bandaid'
  | 'elixir'
  | 'amulet'
  | 'leaf_heart'
  | 'tombstone'
  | 'lantern'
  | 'hourglass'
  | 'book'
  | 'star'
  | 'anvil'
  | 'hammer'
  | 'mushroom'
  | 'spore';

export interface PassiveItemDef {
  id: string;
  name: string;
  basePrice: number;
  tier: WeaponTier; // Single fixed rarity per item! Tier IV is EXCLUSIVELY the 10 scaling items (+ Trickster exclusive).
  color: string;
  icon: ItemIconKey;
  shortDesc: string;
  detailDesc: string;
  exclusiveTo?: CharacterId;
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
    | 'vital_prism'
    | 'sepulcher_grimoire'
    | 'crown_of_hollow_kings'
    | 'celestial_codex'
    | 'astrolabe_heart'
    | 'volcanic_anvil'
    | 'sovereign_hammer_seal'
    | 'elder_puffball'
    | 'bioluminescent_heart';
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

export type DangerHazardType = 'dew' | 'bramble' | 'lava' | 'tesla' | 'frost' | 'void_rift';

export interface DangerDef {
  level: DangerLevel;
  name: string;
  shortName: string;
  ruleTitle: string;
  ruleDesc: string;
  hazardName: string;
  hazardDesc: string;
  hazardType: DangerHazardType;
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
  themeName: string;
  bgPrimary: string;
  bgSecondary: string;
  accentColor: string;
  cardBg: string;
  cardBorder: string;
  musicTrack: 'd0' | 'd1' | 'd2' | 'd3' | 'd4' | 'd5';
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
  // Per-player independent economy & leveling (no shared bank in multiplayer)
  seeds: number;
  bagSeeds: number;
  level: number;
  xp: number;
  xpToNext: number;
  mechStage?: 1 | 2 | 3 | 4;
  skyFlightActive?: boolean;
  skyFlightReady?: boolean;
  skyFlightTimer?: number;
  gymStage?: number;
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
  // Turn 10: Final Melon boss transformation
  morphBossId?: BossArchetypeId | null;
  morphTimer?: number;
  morphDuration?: number;
  morphUsedThisWave?: boolean;
  // Status indicators
  fueled?: boolean;
  burning?: boolean;
  doubleBurning?: boolean;
  cursed?: boolean;
  starMarked?: boolean;
  slagged?: boolean;
  spored?: boolean;
  activeSummonCount?: number;
  // Necromancer private Souls & dual 5-level Mastery bars
  souls?: number;
  totalSoulsEarned?: number;
  necroFamily?: 'skull' | 'scythe' | null;
  skullTierSum?: number;
  scytheTierSum?: number;
  skullMasteryLv?: 1 | 2 | 3 | 4 | 5 | 6;
  scytheMasteryLv?: 1 | 2 | 3 | 4 | 5 | 6;
  skullSummonCost?: number;
  scytheSummonCost?: number;
  necroSummonCap?: number;
  necroSummonCd?: number;
}

export interface SavedPlayerRunState {
  slot: PlayerSlotIndex;
  characterId: CharacterId;
  hp: number;
  seeds: number;
  bagSeeds: number;
  level: number;
  xp: number;
  xpToNext: number;
  kills: number;
  damageTaken: number;
  weapons: Array<{ id: WeaponId; tier: WeaponTier }>;
  items: Record<string, number>;
  structures: Record<string, number>;
  permMods: Partial<PlayerStats>;
  architectTurret: ArchitectTurretState | null;
  bannedIds: string[];
  pendingLevelUps: number;
  shopOffers: ShopOffer[];
  shopRerollCost: number;
  levelUpRerollCost: number;
  tempWaveMeleeBonus: number;
  vampireHpGained: number;
  dodgesCount: number;
  gymMuscleStage: number;
  mechStage: 1 | 2 | 3 | 4;
  souls?: number;
  totalSoulsEarned?: number;
  necroFamily?: 'skull' | 'scythe' | null;
}

export interface SavedRunState {
  savedAt: number;
  mode: GameMode;
  danger: DangerLevel;
  playerCount: 1 | 2 | 3 | 4;
  wave: number;
  phase: 'BETWEEN_WAVES' | 'WAVE_START';
  runTimeSec: number;
  totalKills: number;
  seedSplitCursor: number;
  isEndless: boolean;
  players: SavedPlayerRunState[];
}

export type SaveSlotIndex = 0 | 1 | 2;

export interface SaveSlotSummary {
  slot: SaveSlotIndex;
  unlockedCount: number;
  maxDangerUnlocked: DangerLevel;
  totalKills: number;
  totalWins: number;
  hasSavedRun: boolean;
  savedRunWave: number;
}

export interface SaveData {
  unlockedCharacters: CharacterId[];
  maxDangerUnlocked: DangerLevel;
  bestWaves: Partial<Record<CharacterId, number>>;
  bestDangerByChar: Partial<Record<CharacterId, number>>;
  bestWinBadgeByChar: Partial<Record<CharacterId, WinBadgeId>>;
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
  mirrorArenaCleared: boolean;
  junkyardCleared: boolean;
  gymCleared: boolean;
  graveyardCleared: boolean;
  bossRushCleared: boolean;
  maxSpeedPctReached: number;
  vsCompletions: number;
  // New burn / flame progression metrics
  totalBurnTicks: number;
  totalBurnsApplied: number;
  burningKills: number;
  savedRun: SavedRunState | null;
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
  vsFormat: VsMatchFormat;
  customTeams: [number, number, number, number];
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
  bossPhase: 1 | 2 | 3;
  bossShieldActive?: boolean;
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
  // VS Mode & global helpers
  vsRound: number;
  vsMaxRounds: number;
  vsFormat: VsMatchFormat;
  vsWinnerText: string;
  vsLastRoundWinners: number[];
  vsArenaScale: number;
  inflationMult: number;
}
