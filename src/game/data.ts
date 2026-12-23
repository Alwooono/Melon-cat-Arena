import {
  ActiveSetBonus,
  ArchitectItemDef,
  ArchitectItemId,
  ArchitectStatKey,
  ArchitectTurretState,
  ArenaObstacle,
  ArenaShape,
  BossArchetypeDef,
  BossArchetypeId,
  CharacterDef,
  CharacterId,
  DangerDef,
  DangerLevel,
  FunAbilityDef,
  FunAbilityId,
  PassiveItemDef,
  PlayerBindingInfo,
  PlayerStats,
  StatKey,
  StructureDef,
  StructureId,
  WeaponDef,
  WeaponId,
  WeaponSetDef,
  WeaponSetId,
  WeaponTier,
} from './types';

export const MAX_WAVES = 20;
export const BLOB_MADNESS_WAVES = 10;
export const MIRROR_ARENA_WAVES = 10;
export const JUNKYARD_WAVES = 10;
export const GYM_WAVES = 10;
export const BOSS_RUSH_WAVES = 11;
export const VS_MAX_ROUNDS = 5;
export const SHOP_BAN_LIMIT = 5;
export const ARENA_PADDING = 38;
export const PLAYER_IMAGE_SRC = '/assets/aistudio/image_c32dfd70.png';

/** Wave bounty for Boss Rush W1..W10: 500, 600, 700 ... 1400 Seeds per player! */
export function getBossRushReward(wave: number): number {
  return 400 + Math.max(1, wave) * 100;
}

/** Unified Boss Registry powering both Boss Rush (W1-W11) and The Final Melon's random morphs! */
export const BOSS_ARCHETYPES: BossArchetypeDef[] = [
  { id: 'melon_monarch', name: 'Melon Monarch', radius: 50, hpMult: 260, speed: 88, accentColor: '#7ce85b', signature: 'Dash Charge · Radial Burst · Laser Sweep', musicTrack: 'boss', dangerOrigin: 0 },
  { id: 'bramble_king', name: 'Bramble King', radius: 52, hpMult: 260, speed: 92, accentColor: '#4ade80', signature: 'Vine Barrage · Bouncing Orbs · Thorn Slam', musicTrack: 'boss', dangerOrigin: 1 },
  { id: 'cinder_sovereign', name: 'Cinder Sovereign', radius: 54, hpMult: 260, speed: 95, accentColor: '#fb923c', signature: 'Fire Nova · Mortar Rain · Twin Dash', musicTrack: 'boss', dangerOrigin: 2 },
  { id: 'storm_conductor', name: 'Storm Conductor', radius: 54, hpMult: 260, speed: 100, accentColor: '#facc15', signature: 'Blink Dash · Laser Sweep · Shockwave Rings', musicTrack: 'boss', dangerOrigin: 3 },
  { id: 'eclipse_warden', name: 'Eclipse Warden', radius: 56, hpMult: 260, speed: 104, accentColor: '#38bdf8', signature: 'Shadow Blink · Bouncing Orbs · Cross Lasers', musicTrack: 'boss', dangerOrigin: 4 },
  { id: 'abyssal_apex', name: 'Abyssal Apex Melon', radius: 60, hpMult: 260, speed: 108, accentColor: '#c084fc', signature: 'All Attacks · Void Volleys · Cataclysm Ring', musicTrack: 'boss', dangerOrigin: 5 },
  { id: 'king_blobfish', name: 'King Blobfish', radius: 72, hpMult: 220, speed: 82, accentColor: '#ff7eb6', signature: 'Belly Slam · Slime Volley · Bubble Rings', musicTrack: 'boss', modeOrigin: 'blob_madness' },
  { id: 'prism_sovereign', name: 'The Prism Sovereign', radius: 60, hpMult: 230, speed: 94, accentColor: '#7dd3fc', signature: 'Prism Laser · Mirror Decoys · Shard Nova', musicTrack: 'boss', modeOrigin: 'mirror_arena' },
  { id: 'old_mech', name: 'The Old Mech', radius: 78, hpMult: 250, speed: 80, accentColor: '#f59e0b', signature: 'Homing Missiles · Grab & Throw · Rocket Leap', musicTrack: 'boss', modeOrigin: 'junkyard' },
  { id: 'big_al', name: 'Big Al', radius: 76, hpMult: 240, speed: 86, accentColor: '#ef4444', signature: 'Barbell Slam · Protein Rage · Dumbbell Throw', musicTrack: 'big_al', modeOrigin: 'gym' },
  { id: 'chrono_rind', name: 'Chrono-Rind Sovereign', radius: 82, hpMult: 310, speed: 92, accentColor: '#ffd166', signature: 'Gravity Collapse · Time-Echo Replay · Arena Divide', musicTrack: 'chrono_rind', modeOrigin: 'boss_rush' },
];

export const BOSS_ARCHETYPE_MAP: Record<BossArchetypeId, BossArchetypeDef> = Object.fromEntries(
  BOSS_ARCHETYPES.map((b) => [b.id, b])
) as Record<BossArchetypeId, BossArchetypeDef>;

export const CLASSIC_BOSS_IDS: BossArchetypeId[] = [
  'melon_monarch',
  'bramble_king',
  'cinder_sovereign',
  'storm_conductor',
  'eclipse_warden',
  'abyssal_apex',
  'king_blobfish',
  'prism_sovereign',
  'old_mech',
  'big_al',
];

export const ALL_BOSS_IDS: BossArchetypeId[] = [
  ...CLASSIC_BOSS_IDS,
  'chrono_rind',
];

export const BOSS_RUSH_ORDER: BossArchetypeId[] = [
  ...CLASSIC_BOSS_IDS,
  'chrono_rind',
];

export const BREWSTER_POTION_IDS: WeaponId[] = [
  'healing_potion',
  'acid_flask',
  'frost_vial',
  'volatile_brew',
];

export const VS_BANNED_LEVEL_STATS = new Set<string>([
  'hpRegen',
  'luck',
  'harvest',
  'healingBonusPct',
]);

// Smooth exponential-feeling inflation: very gentle early, steep late (~3.0x by Wave 20!)
// W1: 1.00x | W5: 1.12x | W10: 1.48x | W15: 2.10x | W20: 3.00x
export function getShopInflationMult(wave: number): number {
  const w = Math.max(1, wave - 1);
  return Number((1 + 0.0055 * w * w + 0.001 * w).toFixed(3));
}

export function getInflatedPrice(basePrice: number, wave: number, charPriceMult = 1): number {
  return Math.max(1, Math.round(basePrice * getShopInflationMult(wave) * charPriceMult));
}

// TURN 5 GLOBAL BALANCE CONSTANTS
export const BASE_STARTING_HP = 14;         // 75% less starting HP (down from 55)
export const HP_MOD_SCALE = 0.75;           // -25% to all positive HP modifications
export const GLOBAL_PLAYER_DMG_MULT = 1.625; // 1.25x * 1.30x = +62.5% vs original damage!
export const LUCK_MOD_SCALE = 0.4;          // -60% to all Luck modifications

// All 6 arena shapes expanded ~50% bigger with rich themed scenery!
export const ARENA_CONFIGS: Record<
  ArenaShape,
  { name: string; width: number; height: number; circular?: boolean; obstacles: ArenaObstacle[]; desc: string }
> = {
  standard: {
    name: 'Garden Patch',
    width: 1770,
    height: 1050,
    obstacles: [],
    desc: 'Expansive sunlit garden filled with leafy bushes & flowers.',
  },
  cage: {
    name: 'Tiny Cage',
    width: 1230,
    height: 765,
    obstacles: [],
    desc: 'Reinforced iron cage — tight brawling with riveted steel walls.',
  },
  meadow: {
    name: 'Giant Meadow',
    width: 2280,
    height: 1350,
    obstacles: [],
    desc: 'Vast rolling meadow carpeted with wildflowers & swaying grass.',
  },
  corridor: {
    name: 'Long Corridor',
    width: 2340,
    height: 675,
    obstacles: [],
    desc: 'Sweeping stone lane highway lined with painted stripes & pavers.',
  },
  circle: {
    name: 'Round Colosseum',
    width: 1470,
    height: 1380,
    circular: true,
    obstacles: [],
    desc: 'Grand circular sand-pit arena ringed with banners & stone arches.',
  },
  pillars: {
    name: 'Twin Planters',
    width: 1830,
    height: 1080,
    obstacles: [
      { x: 480, y: 398, w: 180, h: 285 },
      { x: 1170, y: 398, w: 180, h: 285 },
    ],
    desc: 'Massive cedar planter boxes overflowing with ferns & berries.',
  },
  mirror_maze: {
    name: 'Mirror Arena',
    width: 2120,
    height: 1320,
    // Dense interconnected glass labyrinth with ~145px navigable corridors & infinite live reflections
    obstacles: [
      // Outer corridor ring connected at L-corners
      { x: 200, y: 170, w: 320, h: 26 },
      { x: 200, y: 170, w: 26, h: 310 },
      { x: 200, y: 840, w: 26, h: 310 },
      { x: 200, y: 1124, w: 320, h: 26 },
      { x: 1600, y: 170, w: 320, h: 26 },
      { x: 1894, y: 170, w: 26, h: 310 },
      { x: 1894, y: 840, w: 26, h: 310 },
      { x: 1600, y: 1124, w: 320, h: 26 },
      // Top & bottom maze T-junction walls
      { x: 700, y: 170, w: 270, h: 26 },
      { x: 822, y: 170, w: 26, h: 175 },
      { x: 1150, y: 170, w: 270, h: 26 },
      { x: 1272, y: 170, w: 26, h: 175 },
      { x: 700, y: 1124, w: 270, h: 26 },
      { x: 822, y: 975, w: 26, h: 175 },
      { x: 1150, y: 1124, w: 270, h: 26 },
      { x: 1272, y: 975, w: 26, h: 175 },
      // Left & right interlocking baffles
      { x: 420, y: 360, w: 26, h: 260 },
      { x: 420, y: 594, w: 180, h: 26 },
      { x: 420, y: 740, w: 180, h: 26 },
      { x: 420, y: 740, w: 26, h: 230 },
      { x: 1674, y: 360, w: 26, h: 260 },
      { x: 1520, y: 594, w: 180, h: 26 },
      { x: 1520, y: 740, w: 180, h: 26 },
      { x: 1674, y: 740, w: 26, h: 230 },
      // Inner Hall of Mirrors connected chamber with 4 narrow sightlines
      { x: 640, y: 400, w: 260, h: 26 },
      { x: 640, y: 400, w: 26, h: 185 },
      { x: 1220, y: 400, w: 260, h: 26 },
      { x: 1454, y: 400, w: 26, h: 185 },
      { x: 640, y: 735, w: 26, h: 185 },
      { x: 640, y: 894, w: 260, h: 26 },
      { x: 1454, y: 735, w: 26, h: 185 },
      { x: 1220, y: 894, w: 260, h: 26 },
      // Central prism divider cross
      { x: 930, y: 580, w: 260, h: 24 },
      { x: 1048, y: 500, w: 24, h: 320 },
    ],
    desc: 'Connected labyrinth of mirror walls & dozens of disorienting moving reflections.',
  },
  junkyard: {
    name: 'The Junkyard',
    width: 1920,
    height: 1160,
    obstacles: [
      // Scrap piles (drawn as detailed gears, microwaves, vacuums & CRT stacks)
      { x: 340, y: 270, w: 150, h: 110 },
      { x: 1430, y: 780, w: 150, h: 110 },
    ],
    desc: 'Rusted scrap arena packed with giant gear piles, microwaves & old vacuums.',
  },
  gym: {
    name: 'The Gym',
    width: 1960,
    height: 1180,
    obstacles: [
      // Four detailed gym equipment stations (treadmill bank, squat rack, bench press, dumbbell rack)
      { x: 310, y: 245, w: 185, h: 105 },
      { x: 1465, y: 245, w: 185, h: 105 },
      { x: 310, y: 830, w: 185, h: 105 },
      { x: 1465, y: 830, w: 185, h: 105 },
    ],
    desc: 'Rubberized lifting floor stocked with treadmills, squat racks, dumbbells & bench presses.',
  },
  colosseum: {
    name: 'Grand Colosseum',
    width: 3200,
    height: 2200,
    circular: true,
    obstacles: [
      { x: 960, y: 740, w: 96, h: 96 },
      { x: 2144, y: 740, w: 96, h: 96 },
      { x: 960, y: 1364, w: 96, h: 96 },
      { x: 2144, y: 1364, w: 96, h: 96 },
    ],
    desc: 'Massive sand-pit PvP Colosseum with four marble pillars and roaring banners.',
  },
  boss_rush: {
    name: 'Sanctum of Sovereigns',
    width: 1760,
    height: 1180,
    circular: true,
    obstacles: [
      { x: 460, y: 340, w: 74, h: 74 },
      { x: 1226, y: 340, w: 74, h: 74 },
      { x: 460, y: 766, w: 74, h: 74 },
      { x: 1226, y: 766, w: 74, h: 74 },
    ],
    desc: 'Gilded boss-gauntlet colosseum hosting all 10 classic bosses plus the Chrono-Rind Sovereign.',
  },
};

export const PLAYER_BINDINGS: PlayerBindingInfo[] = [
  { slot: 0, label: 'P1', moveKeys: 'WASD', dashKey: 'L-Shift', color: '#7ce85b' },
  { slot: 1, label: 'P2', moveKeys: 'TFGH', dashKey: 'R', color: '#66c4ff' },
  { slot: 2, label: 'P3', moveKeys: 'IJKL', dashKey: 'U', color: '#f5be41' },
  { slot: 3, label: 'P4', moveKeys: 'Arrows', dashKey: 'R-Shift', color: '#ff738a' },
];

export function getPlayerBinding(slot: 0 | 1 | 2 | 3, playerCount: 1 | 2 | 3 | 4): PlayerBindingInfo {
  if (playerCount === 2 && slot === 1) {
    return { slot: 1, label: 'P2', moveKeys: 'Arrows', dashKey: 'R-Shift', color: '#66c4ff' };
  }
  if (playerCount === 3 && slot === 2) {
    return { slot: 2, label: 'P3', moveKeys: 'Arrows', dashKey: 'R-Shift', color: '#f5be41' };
  }
  return PLAYER_BINDINGS[slot];
}

export const STAT_TOOLTIPS: Record<string, { title: string; desc: string }> = {
  maxHp: {
    title: 'Max HP',
    desc: 'Maximum health before you are knocked out. Positive Max HP bonuses are scaled by -25%.',
  },
  armor: {
    title: 'Armor',
    desc: 'Reduces incoming damage from every hit. Higher Armor also scales items like Rind Reactor.',
  },
  damagePct: {
    title: 'Damage %',
    desc: 'Multiplies damage from all weapons, trails, turrets, bombs, and mech attacks.',
  },
  attackSpeedPct: {
    title: 'Attack Speed',
    desc: 'Makes weapons fire, swing, and punch faster. Negative values slow down attacks.',
  },
  critChance: {
    title: 'Crit Chance',
    desc: 'Chance for any hit to deal massive critical damage (default ~1.7×–2× depending on weapon).',
  },
  moveSpeedPct: {
    title: 'Move Speed',
    desc: 'Increases how fast your cat runs across the arena. Reaching +60% in a run unlocks Hypersonic!',
  },
  meleeDmg: {
    title: 'Melee Damage',
    desc: 'Adds flat damage to melee blades, hammers, whips, and The New Mech’s right-arm punch.',
  },
  rangedDmg: {
    title: 'Ranged Damage',
    desc: 'Adds flat damage to guns, projectiles, Volleyball, and The New Mech’s left-arm cannon.',
  },
  elementalDmg: {
    title: 'Elemental Damage',
    desc: 'Adds flat damage to frost, fire, arcane, shadow, burns, and Hypersonic’s flame trail.',
  },
  aoeBonusPct: {
    title: 'AoE Size',
    desc: 'Expands splash radius, blast zones, shockwaves, trails, and bomb explosions.',
  },
  hpRegen: {
    title: 'HP Regen',
    desc: 'Passively restores health every second while alive. Boosted by Healing Bonus.',
  },
  lifeSteal: {
    title: 'Life Steal',
    desc: 'Chance on hitting enemies to heal 1 HP. Boosted by Healing Bonus.',
  },
  luck: {
    title: 'Luck',
    desc: 'Improves chances of higher-tier shop items, level-ups, and bonus crates. Scaled by -60%.',
  },
  harvest: {
    title: 'Harvest',
    desc: 'Grants bonus Seeds and XP automatically at the end of every wave.',
  },
  dodge: {
    title: 'Dodge',
    desc: 'Percent chance to completely evade an incoming attack (capped at 40%).',
  },
  thorns: {
    title: 'Thorns',
    desc: 'Deals damage back to enemies that hit you in close range and powers thorns bursts.',
  },
  dashCooldownPct: {
    title: 'Dash Cooldown',
    desc: 'Higher values make your Dash recharge faster so you can evade more often.',
  },
  healingBonusPct: {
    title: 'Healing Bonus',
    desc: 'Multiplies all healing received from HP Regen, Life Steal, fruit drops, and fountains.',
  },
  curse: {
    title: 'Curse',
    desc: 'Empowers cursed weapons/items (+% damage & special effects) and boosts high-tier drop potential, while slightly toughening enemies.',
  },
  confusion: {
    title: 'Confusion',
    desc: 'Trickster exclusive! Chance on hit to baffle enemies so they wander in random directions. Fueled by equipping ??? class weapons.',
  },
  shield: {
    title: 'Shield',
    desc: 'Temporary protective barrier that absorbs damage before your real HP drops.',
  },
};

export const BASE_STATS: PlayerStats = {
  maxHp: BASE_STARTING_HP,
  hpRegen: 0.3,
  damagePct: 0,
  meleeDmg: 0,
  rangedDmg: 0,
  elementalDmg: 0,
  attackSpeedPct: 0,
  critChance: 5,
  moveSpeedPct: 0,
  armor: 0,
  pickupRange: 100,
  luck: 0,
  harvest: 6,
  bossDmgPct: 0,
  lifeSteal: 0,
  knockbackPct: 0,
  aoeBonusPct: 0,
  chillBonusPct: 0,
  pierceBonus: 0,
  // 5 new stats
  dodge: 0,
  thorns: 0,
  dashCooldownPct: 0,
  healingBonusPct: 0,
  curse: 0,
  confusion: 0,
};

// EXACT RARITY COLORS:
// Tier I = Gray, Tier II = Light Blue, Tier III = Purple, Tier IV = Red
export const TIER_COLORS: Record<
  WeaponTier,
  { border: string; text: string; bg: string; cardBg: string; headerBg: string; label: string; short: string }
> = {
  1: {
    border: '#8992a2',
    text: '#eef1f5',
    bg: 'rgba(110,118,130,0.32)',
    cardBg: '#363b43',
    headerBg: '#25292f',
    label: 'Tier I',
    short: 'I',
  },
  2: {
    border: '#63bfff',
    text: '#ddf2ff',
    bg: 'rgba(92,196,255,0.28)',
    cardBg: '#1e5078',
    headerBg: '#143854',
    label: 'Tier II',
    short: 'II',
  },
  3: {
    border: '#c385ff',
    text: '#f3e6ff',
    bg: 'rgba(182,115,255,0.28)',
    cardBg: '#4c2675',
    headerBg: '#341952',
    label: 'Tier III',
    short: 'III',
  },
  4: {
    border: '#ff6478',
    text: '#ffe6ea',
    bg: 'rgba(255,90,112,0.3)',
    cardBg: '#7a1f2c',
    headerBg: '#55141e',
    label: 'Tier IV',
    short: 'IV',
  },
};

// 11 WEAPON CLASSES (6 existing + Engineering + 4 confirmed: Arcane, Mechanical, Fire, Shadow)
export const WEAPON_SETS: Record<WeaponSetId, WeaponSetDef> = {
  melon: { id: 'melon', name: 'Melon', color: '#7ce85b', bg: 'rgba(124,232,91,0.18)', summary: '+Max HP & HP Regen' },
  seed: { id: 'seed', name: 'Seed', color: '#f5be41', bg: 'rgba(245,190,65,0.18)', summary: '+Atk Spd & +Crit' },
  splash: { id: 'splash', name: 'Splash', color: '#5cc4ff', bg: 'rgba(92,196,255,0.18)', summary: '+Elem Dmg & +AoE Size' },
  blade: { id: 'blade', name: 'Blade', color: '#ff738a', bg: 'rgba(255,115,138,0.18)', summary: '+Melee Dmg & +Life Steal' },
  heavy: { id: 'heavy', name: 'Heavy', color: '#d9a468', bg: 'rgba(217,164,104,0.18)', summary: '+Armor & +Knockback' },
  frost: { id: 'frost', name: 'Frost', color: '#9cf2ff', bg: 'rgba(156,242,255,0.18)', summary: '+Chill Dmg & +Speed' },
  engineering: { id: 'engineering', name: 'Engineering', color: '#45d9c6', bg: 'rgba(69,217,198,0.18)', summary: '+Turret Spd & +Thorns' },
  arcane: { id: 'arcane', name: 'Arcane', color: '#c385ff', bg: 'rgba(195,133,255,0.18)', summary: '+Elem Dmg & +Dash CD' },
  mechanical: { id: 'mechanical', name: 'Mechanical', color: '#b7c4d1', bg: 'rgba(183,196,209,0.18)', summary: '+Armor & +Pierce' },
  fire: { id: 'fire', name: 'Fire', color: '#ff8243', bg: 'rgba(255,130,67,0.18)', summary: '+Dmg % & +AoE Size' },
  shadow: { id: 'shadow', name: 'Shadow', color: '#b366ff', bg: 'rgba(179,102,255,0.18)', summary: '+Dodge & +Curse' },
  mystery: { id: 'mystery', name: '???', color: '#f0abfc', bg: 'rgba(240,171,252,0.18)', summary: '+Confusion Chance (Trickster)' },
  support: { id: 'support', name: 'Support', color: '#38ef7d', bg: 'rgba(56,239,125,0.18)', summary: '+Healing Bonus & +HP Regen' },
  symphony: { id: 'symphony', name: 'Symphony', color: '#fbbf24', bg: 'rgba(251,191,36,0.18)', summary: '+Atk Spd & +Healing Bonus' },
  gravity: { id: 'gravity', name: 'Gravity', color: '#38bdf8', bg: 'rgba(56,189,248,0.18)', summary: '+Pickup Range & +Knockback' },
  origami: { id: 'origami', name: 'Origami', color: '#fb7185', bg: 'rgba(251,113,133,0.18)', summary: '+Dodge & +Crit Chance' },
  culinary: { id: 'culinary', name: 'Culinary', color: '#f97316', bg: 'rgba(249,115,22,0.18)', summary: '+Max HP & +AoE Size' },
  nautical: { id: 'nautical', name: 'Nautical', color: '#2dd4bf', bg: 'rgba(45,212,191,0.18)', summary: '+Armor & +Dmg %' },
};

export function computeActiveWeaponSets(weapons: Array<{ id: WeaponId }>): ActiveSetBonus[] {
  const counts = new Map<WeaponSetId, number>();
  for (const w of weapons) {
    const def = WEAPON_MAP[w.id];
    if (!def) continue;
    for (const s of def.sets) {
      counts.set(s, (counts.get(s) ?? 0) + 1);
    }
  }
  const bonuses: ActiveSetBonus[] = [];
  for (const [setId, count] of counts.entries()) {
    if (count < 2) continue;
    const def = WEAPON_SETS[setId];
    const step = count - 1;
    let mods: Partial<PlayerStats> = {};
    let bonusText = '';
    switch (setId) {
      case 'melon':
        mods = { maxHp: step * 6, hpRegen: Number((step * 0.5).toFixed(1)) };
        bonusText = `+${Math.round((mods.maxHp ?? 0) * HP_MOD_SCALE)} HP, +${mods.hpRegen}/s`;
        break;
      case 'seed':
        mods = { attackSpeedPct: step * 6, critChance: step * 4 };
        bonusText = `+${mods.attackSpeedPct}% AtkSpd, +${mods.critChance}% Crit`;
        break;
      case 'splash':
        mods = { elementalDmg: step * 2, aoeBonusPct: step * 10 };
        bonusText = `+${mods.elementalDmg} Elem, +${mods.aoeBonusPct}% AoE`;
        break;
      case 'blade':
        mods = { meleeDmg: step * 2, lifeSteal: step * 3 };
        bonusText = `+${mods.meleeDmg} Mel, +${mods.lifeSteal}% LS`;
        break;
      case 'heavy':
        mods = { armor: Math.ceil(step * 1.5), knockbackPct: step * 16 };
        bonusText = `+${mods.armor} Arm, +${mods.knockbackPct}% KB`;
        break;
      case 'frost':
        mods = { chillBonusPct: step * 14, moveSpeedPct: step * 4 };
        bonusText = `+${mods.chillBonusPct}% Chill, +${mods.moveSpeedPct}% Spd`;
        break;
      case 'engineering':
        mods = { attackSpeedPct: step * 5, thorns: step * 3, healingBonusPct: step * 6 };
        bonusText = `+${mods.attackSpeedPct}% Spd, +${mods.thorns} Thr, +${mods.healingBonusPct}% Heal`;
        break;
      case 'arcane':
        mods = { elementalDmg: step * 2.5, dashCooldownPct: step * 8 };
        bonusText = `+${mods.elementalDmg} Elem, +${mods.dashCooldownPct}% DashCD`;
        break;
      case 'mechanical':
        mods = { armor: step * 1, pierceBonus: step >= 2 ? 1 : 0, rangedDmg: step * 2 };
        bonusText = `+${mods.armor} Arm, +${mods.rangedDmg} Rng${step >= 2 ? ', +1 Prc' : ''}`;
        break;
      case 'fire':
        mods = { damagePct: step * 6, aoeBonusPct: step * 8 };
        bonusText = `+${mods.damagePct}% Dmg, +${mods.aoeBonusPct}% AoE`;
        break;
      case 'shadow':
        mods = { dodge: step * 5, curse: step * 2 };
        bonusText = `+${mods.dodge}% Dodge, +${mods.curse} Curse`;
        break;
      case 'mystery':
        mods = { confusion: step * 12 };
        bonusText = `+${mods.confusion}% Confusion`;
        break;
      case 'support':
        mods = { healingBonusPct: step * 10, hpRegen: Number((step * 0.4).toFixed(1)) };
        bonusText = `+${mods.healingBonusPct}% Heal, +${mods.hpRegen} Rgn`;
        break;
      case 'symphony':
        mods = { attackSpeedPct: step * 8, healingBonusPct: step * 8 };
        bonusText = `+${mods.attackSpeedPct}% AtkSpd, +${mods.healingBonusPct}% Heal`;
        break;
      case 'gravity':
        mods = { pickupRange: step * 42, knockbackPct: step * 18 };
        bonusText = `+${mods.pickupRange} Magnet, +${mods.knockbackPct}% KB`;
        break;
      case 'origami':
        mods = { dodge: step * 5, critChance: step * 6 };
        bonusText = `+${mods.dodge}% Dodge, +${mods.critChance}% Crit`;
        break;
      case 'culinary':
        mods = { maxHp: step * 8, aoeBonusPct: step * 12 };
        bonusText = `+${Math.round((mods.maxHp ?? 0) * HP_MOD_SCALE)} HP, +${mods.aoeBonusPct}% AoE`;
        break;
      case 'nautical':
        mods = { armor: step * 2, damagePct: step * 7 };
        bonusText = `+${mods.armor} Arm, +${mods.damagePct}% Dmg`;
        break;
    }
    bonuses.push({ id: setId, name: def.name, color: def.color, count, bonusText, mods });
  }
  return bonuses.sort((a, b) => b.count - a.count);
}

// DANGER 0–5 WITH EXCLUSIVE ENEMY + DISTINCT BOSS ATTACK SIGNATURE
export const DANGER_LEVELS: DangerDef[] = [
  {
    level: 0,
    name: 'Sunlit Meadow',
    shortName: 'Sunlit',
    themeName: 'Sunlit Meadow',
    ruleTitle: 'Gentle Harvest',
    ruleDesc: '+15% Seed value from all pickups.',
    hazardName: 'Blooming Dew Patches',
    hazardDesc: 'Healing meadow rings occasionally sprout that softly restore HP.',
    hazardType: 'dew',
    bgPrimary: '#2f6338',
    bgSecondary: '#224a2a',
    accentColor: '#7ce85b',
    cardBg: 'rgba(62, 128, 68, 0.38)',
    cardBorder: '#7ce85b',
    musicTrack: 'd0',
    enemyHpMult: 1.0,
    enemyDmgMult: 1.0,
    enemySpeedMult: 1.0,
    spawnRateMult: 1.0,
    eliteWaves: [15],
    doubleFinalBoss: false,
    exclusiveEnemyName: 'Garden Pests',
    exclusiveEnemyDesc: 'Standard melon sprouts, wasps, acorns & slimes.',
    bossName: 'Melon Monarch',
    bossSignature: 'Royal Seed Curtain · Rind Ricochet · Volley Cross · Vine Snare · Crown Spin',
    summary: 'Gentle Harvest (+15% Seeds) · Blooming Dew healing rings.',
  },
  {
    level: 1,
    name: 'Amber Bramblewood',
    shortName: 'Bramble',
    themeName: 'Amber Bramblewood',
    ruleTitle: 'Thorny Growth',
    ruleDesc: '+10% Crit chance for all cats; enemies sprout thorn needles.',
    hazardName: 'Spiked Bramble Patches',
    hazardDesc: 'Thorn beds sprout on the floor, slowing and nicking anyone inside.',
    hazardType: 'bramble',
    bgPrimary: '#5e3c20',
    bgSecondary: '#442b16',
    accentColor: '#f59e0b',
    cardBg: 'rgba(180, 108, 32, 0.38)',
    cardBorder: '#f59e0b',
    musicTrack: 'd1',
    enemyHpMult: 1.18,
    enemyDmgMult: 1.12,
    enemySpeedMult: 1.05,
    spawnRateMult: 1.08,
    eliteWaves: [14],
    doubleFinalBoss: false,
    exclusiveEnemyName: 'Bramble Runner',
    exclusiveEnemyDesc: 'Fast spiked hopper that bursts 6 needles on death.',
    bossName: 'Bramble King',
    bossSignature: 'Thorn Lash Line · Hedge Maze · Briar Mines · Splinter Boomerang · Root Quake',
    summary: 'Thorny Growth (+10% Crit) · Spiked Bramble floor hazards.',
  },
  {
    level: 2,
    name: 'Cinder Bog',
    shortName: 'Cinder',
    themeName: 'Cinder Bog',
    ruleTitle: 'Scorching Heat',
    ruleDesc: '+20% Elemental & burn damage for cats and foes.',
    hazardName: 'Geyser Lava Vents',
    hazardDesc: 'Glowing floor rings erupt into sizzling magma pools.',
    hazardType: 'lava',
    bgPrimary: '#243c3b',
    bgSecondary: '#162827',
    accentColor: '#fb923c',
    cardBg: 'rgba(196, 86, 36, 0.36)',
    cardBorder: '#fb923c',
    musicTrack: 'd2',
    enemyHpMult: 1.36,
    enemyDmgMult: 1.24,
    enemySpeedMult: 1.09,
    spawnRateMult: 1.16,
    eliteWaves: [12, 16],
    doubleFinalBoss: false,
    exclusiveEnemyName: 'Ember Beetle',
    exclusiveEnemyDesc: 'Armored fire bug leaving sizzling lava trails.',
    bossName: 'Cinder Sovereign',
    bossSignature: 'Magma Wave · Ash Pillar Row · Ember Rain · Sulfur Cloud · Volcanic Fork',
    summary: 'Scorching Heat (+20% Elem/Burn) · Geyser Lava Vents.',
  },
  {
    level: 3,
    name: 'Volt Foundry',
    shortName: 'Volt',
    themeName: 'Volt Foundry',
    ruleTitle: 'Overclocked Grid',
    ruleDesc: '+15% Attack Speed for all cats; +10% enemy speed.',
    hazardName: 'Live Tesla Conduits',
    hazardDesc: 'Paired floor pylons telegraph and snap crackling electric arcs.',
    hazardType: 'tesla',
    bgPrimary: '#3f261f',
    bgSecondary: '#2a1814',
    accentColor: '#38bdf8',
    cardBg: 'rgba(42, 128, 178, 0.36)',
    cardBorder: '#38bdf8',
    musicTrack: 'd3',
    enemyHpMult: 1.56,
    enemyDmgMult: 1.36,
    enemySpeedMult: 1.23,
    spawnRateMult: 1.24,
    eliteWaves: [11, 15, 18],
    doubleFinalBoss: false,
    exclusiveEnemyName: 'Arc Wisp',
    exclusiveEnemyDesc: 'Charges crackling sparks and blinks behind you.',
    bossName: 'Storm Conductor',
    bossSignature: 'Chain Arc Tether · Twin Coil · Static Prison · Skybolt Tri-Strike · Overload',
    summary: 'Overclocked (+15% Atk Spd, faster foes) · Tesla Conduit arcs.',
  },
  {
    level: 4,
    name: 'Glacier Spire',
    shortName: 'Glacier',
    themeName: 'Glacier Spire',
    ruleTitle: 'Slick Permafrost',
    ruleDesc: 'Reduced ground traction — smooth icy drift for cats & foes.',
    hazardName: 'Sweeping Frost Gusts',
    hazardDesc: 'Blizzard lanes push fighters and lightly chill exposed targets.',
    hazardType: 'frost',
    bgPrimary: '#213f5c',
    bgSecondary: '#162b40',
    accentColor: '#7dd3fc',
    cardBg: 'rgba(56, 152, 224, 0.38)',
    cardBorder: '#7dd3fc',
    musicTrack: 'd4',
    enemyHpMult: 1.8,
    enemyDmgMult: 1.5,
    enemySpeedMult: 1.17,
    spawnRateMult: 1.32,
    eliteWaves: [11, 14, 17],
    doubleFinalBoss: false,
    exclusiveEnemyName: 'Shadow Stalker',
    exclusiveEnemyDesc: 'Phases translucent before lunging at lethal speed.',
    bossName: 'Eclipse Warden',
    bossSignature: 'Mirror Split · Crescent Fan · Horizon Lance · Orbiting Moons · Implosion',
    summary: 'Slick Permafrost (icy drift) · Sweeping Frost Gust lanes.',
  },
  {
    level: 5,
    name: 'Eclipse Sanctum',
    shortName: 'Eclipse',
    themeName: 'Eclipse Sanctum',
    ruleTitle: 'Apex Cataclysm',
    ruleDesc: '+25% Seed bounty; bosses unleash faster enraged phase shifts.',
    hazardName: 'Collapsing Void Rifts',
    hazardDesc: 'Dark violet wells gently pull fighters inward before detonating.',
    hazardType: 'void_rift',
    bgPrimary: '#26183b',
    bgSecondary: '#170d26',
    accentColor: '#c084fc',
    cardBg: 'rgba(138, 62, 208, 0.42)',
    cardBorder: '#c084fc',
    musicTrack: 'd5',
    enemyHpMult: 2.08,
    enemyDmgMult: 1.66,
    enemySpeedMult: 1.22,
    spawnRateMult: 1.42,
    eliteWaves: [11, 14, 17],
    doubleFinalBoss: false,
    exclusiveEnemyName: 'Void Sovereign',
    exclusiveEnemyDesc: 'Mini-boss orb caster with heavy rind armor.',
    bossName: 'Abyssal Apex Melon',
    bossSignature: 'Singularity Pull · Star Wheel · Rift Tear · Ruin Hammer · Void Cascade',
    summary: 'Apex Cataclysm (+25% Seeds, fierce phases) · Void Rifts.',
  },
];

export const DANGER_MAP: Record<DangerLevel, DangerDef> = Object.fromEntries(
  DANGER_LEVELS.map((d) => [d.level, d])
) as Record<DangerLevel, DangerDef>;

export const STARTER_CHARACTERS: CharacterId[] = [
  'melon_cat',
  'brawler_melon',
  'ranger_melon',
  'tank_melon',
  'sprinter_melon',
  'scout_melon',
];

export const CHARACTERS: CharacterDef[] = [
  // ---- 6 STARTER BEGINNER CATS (unlocked immediately, flat stats only) ----
  {
    id: 'melon_cat',
    name: 'Melon Cat',
    tagline: 'Pure classic melon cat with zero extra stats.',
    startingWeapons: ['seed_rifle', 'water_balloon', 'rind_slicer', 'turret_wrench'],
    maxWeapons: 6,
    statMods: {},
    specialTitle: 'Classic Baseline',
    specialDescription: 'No bonus stats, no penalties, and no special gimmick. Pure survival skill.',
    statHighlights: [{ text: 'No extra stats or modifiers', tone: 'special' }],
    unlockRequirement: 'Unlocked by default',
    unlockShort: 'Starter',
    accessory: { hueRotate: 0, saturate: 1.05, brightness: 1.04, rimColor: '#7ce85b', badgeType: 'none' },
  },
  {
    id: 'brawler_melon',
    name: 'Brawler Melon',
    tagline: 'Simple melee starter with punchy flat stats.',
    startingWeapons: ['rind_slicer', 'thorny_vine'],
    maxWeapons: 6,
    statMods: { meleeDmg: 3, attackSpeedPct: 10, rangedDmg: -2 },
    specialTitle: 'Beginner Melee Starter',
    specialDescription: 'No special scaling or hidden abilities. Just stronger melee swings at the cost of weaker ranged hits.',
    statHighlights: [
      { text: '+3 Melee Damage', tone: 'positive' },
      { text: '+10% Attack Speed', tone: 'positive' },
      { text: '-2 Ranged Damage', tone: 'negative' },
    ],
    unlockRequirement: 'Unlocked by default',
    unlockShort: 'Starter',
    accessory: { hueRotate: -12, saturate: 1.18, brightness: 1.02, rimColor: '#ff6b6b', badgeType: 'brawler' },
  },
  {
    id: 'ranger_melon',
    name: 'Ranger Melon',
    tagline: 'Simple ranged starter with wider seed pickup.',
    startingWeapons: ['seed_rifle', 'melon_slingshot'],
    maxWeapons: 6,
    statMods: { rangedDmg: 3, pickupRange: 40, meleeDmg: -2 },
    specialTitle: 'Beginner Ranged Starter',
    specialDescription: 'No special scaling or hidden abilities. Straightforward ranged boost and easier pickup collection.',
    statHighlights: [
      { text: '+3 Ranged Damage', tone: 'positive' },
      { text: '+40 Pickup Range', tone: 'positive' },
      { text: '-2 Melee Damage', tone: 'negative' },
    ],
    unlockRequirement: 'Unlocked by default',
    unlockShort: 'Starter',
    accessory: { hueRotate: 14, saturate: 1.08, brightness: 1.03, rimColor: '#66b8ff', badgeType: 'ranger' },
  },
  {
    id: 'tank_melon',
    name: 'Tank Melon',
    tagline: 'Sturdy beginner melon built to soak extra hits.',
    startingWeapons: ['watermelon_hammer', 'piston_crusher'],
    maxWeapons: 6,
    statMods: { maxHp: 8, armor: 2, moveSpeedPct: -8 },
    specialTitle: 'Beginner Tough Starter',
    specialDescription: 'No special scaling or hidden abilities. Extra flat health and armor with slightly slower movement.',
    statHighlights: [
      { text: '+6 Max HP (after -25% HP mod)', tone: 'positive' },
      { text: '+2 Armor', tone: 'positive' },
      { text: '-8% Move Speed', tone: 'negative' },
    ],
    unlockRequirement: 'Unlocked by default',
    unlockShort: 'Starter',
    accessory: { hueRotate: 22, saturate: 0.9, brightness: 0.96, rimColor: '#9db38e', badgeType: 'tank_basic' },
  },
  {
    id: 'sprinter_melon',
    name: 'Sprinter Melon',
    tagline: 'Quick beginner melon who dashes often but plays fragile.',
    startingWeapons: ['juice_smg', 'eclipse_dagger'],
    maxWeapons: 6,
    statMods: { moveSpeedPct: 12, dashCooldownPct: 10, maxHp: -4, armor: -1 },
    specialTitle: 'Beginner Speed Starter',
    specialDescription: 'No special scaling or hidden abilities. Faster movement and shorter dash cooldowns, less durability.',
    statHighlights: [
      { text: '+12% Move Speed', tone: 'positive' },
      { text: '+10% Dash Cooldown Recovery', tone: 'positive' },
      { text: '-4 Max HP, -1 Armor', tone: 'negative' },
    ],
    unlockRequirement: 'Unlocked by default',
    unlockShort: 'Starter',
    accessory: { hueRotate: -24, saturate: 1.2, brightness: 1.08, rimColor: '#f5be41', badgeType: 'sprinter' },
  },
  {
    id: 'scout_melon',
    name: 'Scout Melon',
    tagline: 'Friendly beginner gatherer for steady waves and shops.',
    startingWeapons: ['frost_wand', 'water_balloon'],
    maxWeapons: 6,
    statMods: { harvest: 10, luck: 10, critChance: 4, damagePct: -6 },
    specialTitle: 'Beginner Gatherer Starter',
    specialDescription: 'No special scaling or hidden abilities. Small boosts to Harvest, Luck, and Crit with slightly lower damage.',
    statHighlights: [
      { text: '+10 Harvest, +4% Crit Chance', tone: 'positive' },
      { text: '+4% Luck (after -60% Luck mod)', tone: 'positive' },
      { text: '-6% Damage', tone: 'negative' },
    ],
    unlockRequirement: 'Unlocked by default',
    unlockShort: 'Starter',
    accessory: { hueRotate: 32, saturate: 1.12, brightness: 1.05, rimColor: '#5ee08a', badgeType: 'scout' },
  },
  // ---- ORIGINAL 15 UNLOCKABLE CATS ----
  {
    id: 'juice_bomber',
    name: 'Juice Bomber',
    tagline: 'A living melon grenade fighting with impact blasts.',
    startingWeapons: [],
    maxWeapons: 0,
    explodeOnHit: true,
    statMods: { maxHp: 16, armor: 3, hpRegen: 1.4, moveSpeedPct: 12 },
    specialTitle: 'Explosive Body',
    specialDescription: 'Cannot equip ANY weapons. Explodes in a massive juice blast when taking damage and pulses every 1.9s.',
    statHighlights: [
      { text: 'Cannot equip ANY weapons', tone: 'negative' },
      { text: 'Explodes on taking damage (Max HP ×1.8 + Armor ×8)', tone: 'special' },
      { text: '+12 Max HP (after -25%), +3 Armor, +1.4 Regen', tone: 'positive' },
    ],
    unlockRequirement: 'Take 1,200 total damage & survive a wave <15% HP',
    unlockShort: '1.2k dmg + clutch',
    accessory: { hueRotate: -32, saturate: 1.4, brightness: 1.05, rimColor: '#ff5d73', badgeType: 'bomber' },
  },
  {
    id: 'rind_knight',
    name: 'Rind Knight',
    tagline: 'Heavily armored melee guardian.',
    startingWeapons: ['rind_slicer', 'thorny_vine', 'watermelon_hammer'],
    maxWeapons: 6,
    onlyMelee: true,
    statMods: { maxHp: 12, armor: 5, knockbackPct: 25, moveSpeedPct: -8 },
    specialTitle: 'Armor → Melee Dmg',
    specialDescription: 'Melee weapons only. Gains +2 Melee Damage for every 1 point of Armor.',
    statHighlights: [
      { text: '+2 Melee Damage per 1 Armor', tone: 'special' },
      { text: 'Melee weapons only', tone: 'negative' },
      { text: '+5 Armor, +25% Knockback, -8% Speed', tone: 'positive' },
    ],
    unlockRequirement: 'Clear Wave 18 on Danger 1+',
    unlockShort: 'W18 D1+',
    accessory: { hueRotate: 14, saturate: 1.15, brightness: 0.96, rimColor: '#b4c5d6', badgeType: 'knight' },
  },
  {
    id: 'seed_sprinter',
    name: 'Seed Sprinter',
    tagline: 'Speed fuels blinding fire rate.',
    startingWeapons: ['juice_smg', 'melon_slingshot', 'rivet_flak'],
    maxWeapons: 6,
    statMods: { moveSpeedPct: 24, dashCooldownPct: 15, maxHp: -4 },
    specialTitle: 'Speed → Attack Speed',
    specialDescription: 'Every +1% Move Speed grants +1% Attack Speed.',
    statHighlights: [
      { text: '+1% Attack Speed per 1% Move Speed', tone: 'special' },
      { text: '+24% Move Speed, +15% Dash Cooldown', tone: 'positive' },
    ],
    unlockRequirement: 'Dash 250 times & reach +45% Move Speed',
    unlockShort: '250 dashes + 45% spd',
    accessory: { hueRotate: 55, saturate: 1.25, brightness: 1.08, rimColor: '#ffd166', badgeType: 'bandana' },
  },
  {
    id: 'juicer_mage',
    name: 'Juicer Mage',
    tagline: 'Elemental splash and arcane specialist.',
    startingWeapons: ['water_balloon', 'runic_orbiter', 'frost_wand'],
    maxWeapons: 6,
    statMods: { elementalDmg: 5, aoeBonusPct: 16, meleeDmg: -4 },
    specialTitle: 'Elemental Surge',
    specialDescription: 'Supercharges Splash, Frost, Fire, and Arcane area blasts.',
    statHighlights: [
      { text: '+5 Elemental Dmg, +16% AoE Size', tone: 'positive' },
      { text: '-4 Melee Damage', tone: 'negative' },
    ],
    unlockRequirement: 'Eliminate 2,500 total enemies',
    unlockShort: '2,500 kills',
    accessory: { hueRotate: 195, saturate: 1.3, brightness: 1.08, rimColor: '#b37dff', badgeType: 'wizard' },
  },
  {
    id: 'vine_brawler',
    name: 'Vine Brawler',
    tagline: 'Builds melee fury throughout each wave.',
    startingWeapons: ['thorny_vine', 'piston_crusher', 'void_scythe'],
    maxWeapons: 6,
    onlyMelee: true,
    statMods: { meleeDmg: 3, lifeSteal: 6 },
    specialTitle: 'Kill Momentum',
    specialDescription: 'Melee only. Gains +1 Melee Damage per 8 kills during a wave (resets between waves).',
    statHighlights: [
      { text: '+1 Melee Dmg per 8 kills this wave', tone: 'special' },
      { text: '+6% Life Steal, Melee weapons only', tone: 'positive' },
    ],
    unlockRequirement: 'Reach Wave 18 Melee-only',
    unlockShort: 'W18 Melee-only',
    accessory: { hueRotate: -12, saturate: 1.45, brightness: 1.02, rimColor: '#5ee072', badgeType: 'leaf' },
  },
  {
    id: 'golden_cat',
    name: 'Golden Cat',
    tagline: 'Compound harvesting economy master.',
    startingWeapons: ['seed_rifle', 'golden_minigun', 'drone_pod'],
    maxWeapons: 6,
    doubleHarvestGrowth: true,
    statMods: { harvest: 14, luck: 22, damagePct: -8 },
    specialTitle: 'Double Harvest',
    specialDescription: 'Harvest grows 2× faster every wave and seeds sparkle with profit.',
    statHighlights: [
      { text: '2× Harvest growth between waves', tone: 'special' },
      { text: '+14 Harvest, +22% Luck (before -60%)', tone: 'positive' },
      { text: '-8% All Damage', tone: 'negative' },
    ],
    unlockRequirement: 'Collect 10,000 lifetime Seeds',
    unlockShort: '10k seeds',
    accessory: { hueRotate: 42, saturate: 1.65, brightness: 1.15, rimColor: '#f5be41', badgeType: 'crown' },
  },
  {
    id: 'boss_hunter',
    name: 'Boss Hunter',
    tagline: 'Relentless giant-slayer scaling every wave.',
    startingWeapons: ['seed_rifle', 'prism_beam', 'laser_cucumber'],
    maxWeapons: 6,
    statMods: { bossDmgPct: 30, critChance: 10, maxHp: -3 },
    specialTitle: 'Giant Slayer',
    specialDescription: 'Gains +10% Boss Damage per wave reached (2× faster in Bonus modes; maxed in VS).',
    statHighlights: [
      { text: '+10% Boss Damage per wave', tone: 'special' },
      { text: '+30% Boss Dmg, +10% Crit', tone: 'positive' },
    ],
    unlockRequirement: 'Defeat 12 Bosses / Elites',
    unlockShort: '12 bosses',
    accessory: { hueRotate: -45, saturate: 1.25, brightness: 0.96, rimColor: '#ff7d5c', badgeType: 'hunter' },
  },
  {
    id: 'ghost_melon',
    name: 'Ghost Melon',
    tagline: 'Thrives dangerously close to zero HP.',
    startingWeapons: ['void_scythe', 'eclipse_dagger', 'soul_lantern'],
    maxWeapons: 6,
    statMods: { dodge: 18, moveSpeedPct: 12, maxHp: -5 },
    specialTitle: 'Desperation Power',
    specialDescription: 'Gains up to +80% All Damage as HP falls lower.',
    statHighlights: [
      { text: 'Up to +80% Damage at low HP', tone: 'special' },
      { text: '+18% Dodge, +12% Speed', tone: 'positive' },
    ],
    unlockRequirement: 'Win Wave 20 on Danger 1+',
    unlockShort: 'Win D1+',
    accessory: { hueRotate: 160, saturate: 0.45, brightness: 1.28, rimColor: '#c9e6ff', badgeType: 'ghost' },
  },
  {
    id: 'twin_seed',
    name: 'Twin Seed',
    tagline: 'Dual-wielding burst specialist.',
    startingWeapons: ['seed_rifle', 'juice_smg', 'sawblade_yoyo'],
    maxWeapons: 6,
    doubleBurstEvery: 3,
    statMods: { attackSpeedPct: 12, critChance: 6, rangedDmg: 2, maxHp: -4, armor: -1 },
    specialTitle: 'Triple Rhythm',
    specialDescription: 'Every 3rd weapon attack fires an extra bonus projectile.',
    statHighlights: [
      { text: 'Bonus shot every 3rd attack', tone: 'special' },
      { text: '+12% Atk Spd, +6% Crit, +2 Ranged', tone: 'positive' },
      { text: '-4 Max HP, -1 Armor', tone: 'negative' },
    ],
    unlockRequirement: 'Complete 8 Tier IV weapon merges',
    unlockShort: '8 T4 merges',
    accessory: { hueRotate: 78, saturate: 1.35, brightness: 1.06, rimColor: '#a2f578', badgeType: 'twin' },
  },
  {
    id: 'vampire_melon',
    name: 'Vampire Melon',
    tagline: 'Feeds on blood instead of passive regeneration.',
    startingWeapons: ['soul_lantern', 'rind_slicer', 'void_scythe'],
    maxWeapons: 6,
    disableRegen: true,
    statMods: { lifeSteal: 14, healingBonusPct: 25, hpRegen: -10 },
    specialTitle: 'Blood Harvest',
    specialDescription: 'Zero passive HP regen. Gains +1 permanent Max HP per 18 kills.',
    statHighlights: [
      { text: '+1 Max HP per 18 kills', tone: 'special' },
      { text: 'HP Regen disabled', tone: 'negative' },
      { text: '+14% Life Steal, +25% Healing Bonus', tone: 'positive' },
    ],
    unlockRequirement: 'Heal 1,500 total HP across runs',
    unlockShort: '1.5k HP healed',
    accessory: { hueRotate: -65, saturate: 1.5, brightness: 0.9, rimColor: '#d94862', badgeType: 'vampire' },
  },
  {
    id: 'glass_cannon',
    name: 'Glass Cannon',
    tagline: 'Tiny HP cap for gigantic escalating power.',
    startingWeapons: ['prism_beam', 'laser_cucumber', 'dragon_pepper'],
    maxWeapons: 6,
    hpCap: 18,
    statMods: { damagePct: 28, critChance: 16, armor: -4 },
    specialTitle: 'Fragile Titan',
    specialDescription: 'Max HP capped at 18. Gains +5% All Damage per team level.',
    statHighlights: [
      { text: 'Max HP capped at 18', tone: 'negative' },
      { text: '+5% Damage per team level', tone: 'special' },
      { text: '+28% Dmg, +16% Crit', tone: 'positive' },
    ],
    unlockRequirement: 'Win Wave 20 on Danger 2+',
    unlockShort: 'Win D2+',
    accessory: { hueRotate: 145, saturate: 1.4, brightness: 1.22, rimColor: '#9cf0ff', badgeType: 'glass' },
  },
  {
    id: 'pacifist_melon',
    name: 'Pacifist Melon',
    tagline: 'Shuns violence for wealth and survival.',
    startingWeapons: ['frost_wand', 'melon_slingshot'],
    maxWeapons: 3,
    extraCrateChance: true,
    statMods: { dodge: 16, healingBonusPct: 30, harvest: 18, damagePct: -25 },
    specialTitle: 'Peacekeeper',
    specialDescription: 'Only 3 weapon slots. Enemies drop bonus healing berries & crates.',
    statHighlights: [
      { text: 'Max 3 weapon slots, -25% Damage', tone: 'negative' },
      { text: '+16% Dodge, +30% Healing, +18 Harvest', tone: 'positive' },
    ],
    unlockRequirement: 'Win Wave 20 on Danger 3+',
    unlockShort: 'Win D3+',
    accessory: { hueRotate: 88, saturate: 0.9, brightness: 1.16, rimColor: '#fff099', badgeType: 'pacifist' },
  },
  {
    id: 'frost_melon',
    name: 'Frost Melon',
    tagline: 'Freezes every target touched.',
    startingWeapons: ['frost_wand', 'water_balloon'],
    maxWeapons: 6,
    chillOnHit: true,
    statMods: { chillBonusPct: 35, elementalDmg: 4, moveSpeedPct: -8 },
    specialTitle: 'Permafrost',
    specialDescription: 'ALL attacks apply Frost slow for 2s.',
    statHighlights: [
      { text: 'All attacks chill enemies', tone: 'special' },
      { text: '+35% Chill Bonus Dmg, +4 Elem', tone: 'positive' },
      { text: '-8% Move Speed', tone: 'negative' },
    ],
    unlockRequirement: 'Eliminate 600 chilled enemies',
    unlockShort: '600 chilled kills',
    accessory: { hueRotate: 180, saturate: 1.35, brightness: 1.18, rimColor: '#9cf2ff', badgeType: 'frost' },
  },
  {
    id: 'hoarder_cat',
    name: 'Hoarder Cat',
    tagline: 'Carries up to 8 weapons simultaneously.',
    startingWeapons: ['seed_rifle', 'rind_slicer', 'sawblade_yoyo'],
    maxWeapons: 8,
    cheaperReroll: true,
    statMods: { pickupRange: 50, moveSpeedPct: -10, armor: -1 },
    specialTitle: 'Arsenal Hoarder',
    specialDescription: '8 weapon slots & +4% All Damage per equipped weapon.',
    statHighlights: [
      { text: '8 weapon slots & +4% Dmg per weapon', tone: 'special' },
      { text: '25% cheaper rerolls', tone: 'positive' },
      { text: '-10% Move Speed, -1 Armor', tone: 'negative' },
    ],
    unlockRequirement: 'Hold 6 Tier III+ weapons at once',
    unlockShort: '6 T3+ weapons',
    accessory: { hueRotate: 28, saturate: 1.25, brightness: 1.0, rimColor: '#c98536', badgeType: 'hoarder' },
  },
  {
    id: 'cosmic_melon',
    name: 'Cosmic Melon',
    tagline: 'Compounds every positive combat stat each wave.',
    startingWeapons: ['prism_beam', 'golden_minigun', 'void_scythe'],
    maxWeapons: 6,
    statMods: { damagePct: 12, attackSpeedPct: 10, critChance: 8, maxHp: -4, armor: -2 },
    specialTitle: 'Starlight Scaling',
    specialDescription: 'Gains +2% to positive combat stats every wave.',
    statHighlights: [
      { text: '+2% scaling per wave to combat stats', tone: 'special' },
      { text: '+12% Dmg, +10% AtkSpd, +8% Crit', tone: 'positive' },
      { text: '-4 Max HP, -2 Armor', tone: 'negative' },
    ],
    unlockRequirement: 'Win Wave 20 on Danger 4+',
    unlockShort: 'Win D4+',
    accessory: { hueRotate: 245, saturate: 1.6, brightness: 1.12, rimColor: '#7be8ff', badgeType: 'halo' },
  },

  // ---- TURN 3 BATCH (16 CATS: MAP SHAPES, SIZES & PERKS) ----
  {
    id: 'mega_melon',
    name: 'Mega Melon',
    tagline: 'DOUBLE size juggernaut with huge presence.',
    startingWeapons: ['watermelon_hammer', 'piston_crusher'],
    maxWeapons: 6,
    bodyScale: 2.0,
    statMods: { maxHp: 22, armor: 4, knockbackPct: 45, moveSpeedPct: -12 },
    specialTitle: 'Colossal Frame (2.0×)',
    specialDescription: 'Double body size, wider melee arcs, huge HP & armor.',
    statHighlights: [
      { text: '2.0× Body Size (bigger hitbox & reach)', tone: 'special' },
      { text: '+4 Armor, +45% Knockback, -12% Speed', tone: 'positive' },
    ],
    unlockRequirement: 'Take 2,500 total damage across runs',
    unlockShort: '2.5k dmg',
    accessory: { hueRotate: -10, saturate: 1.3, brightness: 0.96, rimColor: '#f5be41', badgeType: 'mega' },
  },
  {
    id: 'mini_melon',
    name: 'Mini Melon',
    tagline: 'Tiny 0.6× speedster hard to hit.',
    startingWeapons: ['juice_smg', 'eclipse_dagger'],
    maxWeapons: 6,
    bodyScale: 0.6,
    statMods: { dodge: 22, moveSpeedPct: 20, maxHp: -4 },
    specialTitle: 'Compact Frame (0.6×)',
    specialDescription: 'Tiny hitbox with sharp Dodge & Move Speed.',
    statHighlights: [
      { text: '0.6× Body Size', tone: 'special' },
      { text: '+22% Dodge, +20% Move Speed', tone: 'positive' },
    ],
    unlockRequirement: 'Reach +45% Speed & trigger 80 dodges',
    unlockShort: '45% spd + 80 dodge',
    accessory: { hueRotate: 120, saturate: 1.2, brightness: 1.15, rimColor: '#9cf0ff', badgeType: 'mini' },
  },
  {
    id: 'cage_cat',
    name: 'Cage Cat',
    tagline: 'Forces a cramped Tiny Cage arena.',
    startingWeapons: ['pulp_shotgun', 'piston_crusher'],
    maxWeapons: 6,
    arenaShape: 'cage',
    arenaScaleMod: -0.18,
    statMods: { armor: 4, damagePct: 16, thorns: 8, moveSpeedPct: -8 },
    specialTitle: 'Map: Tiny Cage',
    specialDescription: 'P1 sets Tiny Cage shape. Every Cage Cat in multiplayer shrinks the arena further!',
    statHighlights: [
      { text: 'Arena becomes Tiny Cage (size stacks!)', tone: 'special' },
      { text: '+4 Armor, +16% Dmg, +8 Thorns', tone: 'positive' },
      { text: '-8% Move Speed', tone: 'negative' },
    ],
    unlockRequirement: 'Clear Wave 16 on Danger 2+',
    unlockShort: 'W16 D2+',
    accessory: { hueRotate: 200, saturate: 0.85, brightness: 0.94, rimColor: '#d4d9e2', badgeType: 'cage' },
  },
  {
    id: 'meadow_cat',
    name: 'Meadow Cat',
    tagline: 'Expands the arena into a Giant Meadow.',
    startingWeapons: ['seed_rifle', 'melon_slingshot'],
    maxWeapons: 6,
    arenaShape: 'meadow',
    arenaScaleMod: 0.22,
    statMods: { moveSpeedPct: 12, pickupRange: 75, harvest: 10, armor: -2 },
    specialTitle: 'Map: Giant Meadow',
    specialDescription: 'P1 sets Giant Meadow shape. Every Meadow Cat in multiplayer expands the arena further!',
    statHighlights: [
      { text: 'Arena becomes Giant Meadow (size stacks!)', tone: 'special' },
      { text: '+12% Speed, +75 Pickup, +10 Harvest', tone: 'positive' },
      { text: '-2 Armor', tone: 'negative' },
    ],
    unlockRequirement: 'Eliminate 4,000 total enemies',
    unlockShort: '4,000 kills',
    accessory: { hueRotate: 22, saturate: 1.25, brightness: 1.1, rimColor: '#7ce85b', badgeType: 'meadow' },
  },
  {
    id: 'corridor_cat',
    name: 'Corridor Cat',
    tagline: 'Reshapes the garden into a Long Corridor.',
    startingWeapons: ['laser_cucumber', 'prism_beam', 'seed_rifle'],
    maxWeapons: 6,
    arenaShape: 'corridor',
    arenaScaleMod: 0.08,
    statMods: { pierceBonus: 2, rangedDmg: 4, maxHp: -3 },
    specialTitle: 'Map: Long Corridor',
    specialDescription: 'Long narrow hallway built for piercing beams and ricochets.',
    statHighlights: [
      { text: 'Arena becomes Long Corridor (+8% scale)', tone: 'special' },
      { text: '+2 Pierce on ranged, +4 Ranged Dmg', tone: 'positive' },
      { text: '-3 Max HP', tone: 'negative' },
    ],
    unlockRequirement: 'Clear Wave 18 on Danger 2+',
    unlockShort: 'W18 D2+',
    accessory: { hueRotate: 210, saturate: 1.1, brightness: 1.0, rimColor: '#f5be41', badgeType: 'corridor' },
  },
  {
    id: 'circle_cat',
    name: 'Ring Cat',
    tagline: 'Turns the garden into a Round Colosseum.',
    startingWeapons: ['water_balloon', 'rivet_flak', 'sawblade_yoyo'],
    maxWeapons: 6,
    arenaShape: 'circle',
    arenaScaleMod: 0.06,
    statMods: { moveSpeedPct: 14, dashCooldownPct: 18, dodge: 8, damagePct: -8 },
    specialTitle: 'Map: Round Colosseum',
    specialDescription: 'Circular fenced arena with zero corners to get trapped in.',
    statHighlights: [
      { text: 'Arena becomes Round Colosseum (+6% scale)', tone: 'special' },
      { text: '+14% Speed, +18% Dash CD, +8% Dodge', tone: 'positive' },
      { text: '-8% Damage', tone: 'negative' },
    ],
    unlockRequirement: 'Collect 16,000 lifetime Seeds',
    unlockShort: '16k seeds',
    accessory: { hueRotate: 35, saturate: 1.3, brightness: 1.08, rimColor: '#ff9d5c', badgeType: 'circle' },
  },
  {
    id: 'split_lane_cat',
    name: 'Planter Cat',
    tagline: 'Places Twin Planters in the arena for cover.',
    startingWeapons: ['turret_wrench', 'seed_mortar', 'magma_ring'],
    maxWeapons: 6,
    arenaShape: 'pillars',
    arenaScaleMod: 0.04,
    statMods: { armor: 3, aoeBonusPct: 20, moveSpeedPct: -8 },
    specialTitle: 'Map: Twin Planters',
    specialDescription: 'Adds two solid garden planters that block foes & shots.',
    statHighlights: [
      { text: 'Arena has Twin Planter cover blocks', tone: 'special' },
      { text: '+3 Armor, +20% AoE Size', tone: 'positive' },
      { text: '-8% Move Speed', tone: 'negative' },
    ],
    unlockRequirement: 'Defeat 20 Bosses / Elites',
    unlockShort: '20 bosses',
    accessory: { hueRotate: -20, saturate: 1.15, brightness: 1.0, rimColor: '#b87e48', badgeType: 'pillars' },
  },
  {
    id: 'magnet_melon',
    name: 'Magnet Melon',
    tagline: 'Pulls seeds & berries from across the entire map.',
    startingWeapons: ['drone_pod', 'seed_rifle'],
    maxWeapons: 6,
    globalMagnet: true,
    statMods: { pickupRange: 250, luck: 15, harvest: 12, damagePct: -10 },
    specialTitle: 'Global Pull',
    specialDescription: 'Every dropped seed & berry magnetizes straight to you.',
    statHighlights: [
      { text: 'Full-map pickup magnet', tone: 'special' },
      { text: '+15% Luck (before -60%), +12 Harvest', tone: 'positive' },
      { text: '-10% Damage', tone: 'negative' },
    ],
    unlockRequirement: 'Collect 22,000 lifetime Seeds',
    unlockShort: '22k seeds',
    accessory: { hueRotate: 220, saturate: 1.25, brightness: 1.06, rimColor: '#ff5c72', badgeType: 'magnet' },
  },
  {
    id: 'crit_lord',
    name: 'Crit Lord',
    tagline: 'Deadly ×3.2 critical multiplier.',
    startingWeapons: ['golden_minigun', 'eclipse_dagger'],
    maxWeapons: 6,
    critMultOverride: 3.2,
    statMods: { critChance: 22, damagePct: -10 },
    specialTitle: 'Apex Crits',
    specialDescription: 'Every weapon crits for ×3.2 damage instead of normal multiplier.',
    statHighlights: [
      { text: 'Crits deal ×3.2 Damage', tone: 'special' },
      { text: '+22% Crit Chance', tone: 'positive' },
      { text: '-10% Base Dmg', tone: 'negative' },
    ],
    unlockRequirement: 'Complete 14 Tier IV merges',
    unlockShort: '14 T4 merges',
    accessory: { hueRotate: 48, saturate: 1.5, brightness: 1.1, rimColor: '#ffd166', badgeType: 'crit' },
  },
  {
    id: 'glass_tank',
    name: 'Shell Tank',
    tagline: 'Huge armor and shield mitigation, slow steps.',
    startingWeapons: ['watermelon_hammer', 'piston_crusher'],
    maxWeapons: 6,
    statMods: { maxHp: 20, armor: 7, healingBonusPct: 20, moveSpeedPct: -14 },
    specialTitle: 'Reinforced Shell',
    specialDescription: 'Soaks punishing hits with stacked Armor and Healing Bonus.',
    statHighlights: [
      { text: '+7 Armor, +20% Healing Bonus', tone: 'positive' },
      { text: '-14% Move Speed', tone: 'negative' },
    ],
    unlockRequirement: 'Heal 3,000 total HP across runs',
    unlockShort: '3k HP healed',
    accessory: { hueRotate: 190, saturate: 1.15, brightness: 0.92, rimColor: '#63bfff', badgeType: 'tank' },
  },
  {
    id: 'thorns_cat',
    name: 'Thorns Cat',
    tagline: 'Punishes every foe that dares touch it.',
    startingWeapons: ['thorny_vine', 'rind_slicer'],
    maxWeapons: 6,
    thornsReflectPct: 220,
    statMods: { thorns: 18, armor: 4, maxHp: 10, moveSpeedPct: -10 },
    specialTitle: 'Retaliation Spines',
    specialDescription: 'Reflects massive thorns damage whenever grazed.',
    statHighlights: [
      { text: '220% contact reflect + 18 flat Thorns', tone: 'special' },
      { text: '+4 Armor, +10 Max HP', tone: 'positive' },
      { text: '-10% Move Speed', tone: 'negative' },
    ],
    unlockRequirement: 'Deal 4,500 total Thorns damage',
    unlockShort: '4.5k thorns dmg',
    accessory: { hueRotate: -25, saturate: 1.4, brightness: 0.95, rimColor: '#469e50', badgeType: 'thorns' },
  },
  {
    id: 'alchemist_cat',
    name: 'Alchemist Cat',
    tagline: 'Cheap items, pricey weapons.',
    startingWeapons: ['runic_orbiter', 'magma_ring'],
    maxWeapons: 6,
    itemPriceMult: 0.72,
    weaponPriceMult: 1.25,
    statMods: { luck: 20, elementalDmg: 4 },
    specialTitle: 'Master Brewer',
    specialDescription: 'Items & Structures cost 28% less; Weapons cost 25% more.',
    statHighlights: [
      { text: '-28% Item/Structure prices', tone: 'positive' },
      { text: '+25% Weapon prices', tone: 'negative' },
    ],
    unlockRequirement: 'Buy 10 Tier IV Scaling Items',
    unlockShort: '10 T4 items',
    accessory: { hueRotate: 265, saturate: 1.4, brightness: 1.06, rimColor: '#c385ff', badgeType: 'alchemist' },
  },
  {
    id: 'splash_king',
    name: 'Splash King',
    tagline: 'Turns every single hit into an AoE splash.',
    startingWeapons: ['water_balloon', 'dragon_pepper'],
    maxWeapons: 6,
    allHitSplash: true,
    statMods: { aoeBonusPct: 35, elementalDmg: 4, attackSpeedPct: -10 },
    specialTitle: 'Tidal Impact',
    specialDescription: 'Every weapon hit triggers a bonus splash wave around the target.',
    statHighlights: [
      { text: 'All hits trigger AoE splash', tone: 'special' },
      { text: '+35% AoE Size, +4 Elemental', tone: 'positive' },
      { text: '-10% Attack Speed', tone: 'negative' },
    ],
    unlockRequirement: 'Eliminate 1,200 chilled enemies',
    unlockShort: '1.2k chilled kills',
    accessory: { hueRotate: 175, saturate: 1.5, brightness: 1.08, rimColor: '#5cc4ff', badgeType: 'splash' },
  },
  {
    id: 'time_melon',
    name: 'Time Melon',
    tagline: 'Compresses every wave timer by 25%.',
    startingWeapons: ['prism_beam', 'arc_coil'],
    maxWeapons: 6,
    waveDurationMult: 0.75,
    statMods: { attackSpeedPct: 16, dashCooldownPct: 24, maxHp: -4 },
    specialTitle: 'Chrono Rush',
    specialDescription: 'Shorter 25% waves for rapid leveling and boss sprints.',
    statHighlights: [
      { text: 'Waves are 25% shorter', tone: 'special' },
      { text: '+16% Atk Spd, +24% Dash CD', tone: 'positive' },
      { text: '-4 Max HP', tone: 'negative' },
    ],
    unlockRequirement: 'Win 5 full Wave 20 runs',
    unlockShort: '5 full wins',
    accessory: { hueRotate: 50, saturate: 1.15, brightness: 1.12, rimColor: '#f5be41', badgeType: 'time' },
  },
  {
    id: 'twin_ring_cat',
    name: 'Burst Cat',
    tagline: 'Double shots every 4th attack.',
    startingWeapons: ['rivet_flak', 'runic_orbiter'],
    maxWeapons: 6,
    doubleBurstEvery: 4,
    statMods: { attackSpeedPct: 10, rangedDmg: 3, damagePct: -8 },
    specialTitle: 'Twin Ring Volley',
    specialDescription: 'Every 4th shot unleashes a synchronized twin strike.',
    statHighlights: [
      { text: 'Double shot every 4th attack', tone: 'special' },
      { text: '+10% Atk Spd, +3 Ranged', tone: 'positive' },
      { text: '-8% Base Damage', tone: 'negative' },
    ],
    unlockRequirement: 'Eliminate 7,000 total enemies',
    unlockShort: '7,000 kills',
    accessory: { hueRotate: 95, saturate: 1.35, brightness: 1.04, rimColor: '#ffd166', badgeType: 'ring' },
  },
  {
    id: 'chaos_melon',
    name: 'Chaos Melon',
    tagline: 'Random weapons & wild stat swings every wave.',
    startingWeapons: ['seed_rifle'],
    maxWeapons: 6,
    chaosWaveShift: true,
    statMods: { curse: 8, damagePct: 14, luck: -10 },
    specialTitle: 'Wild Entropy',
    specialDescription: 'Starts with 2 random weapons and gains a random stat boost every wave.',
    statHighlights: [
      { text: '2 random starters + stat swing/wave', tone: 'special' },
      { text: '+8 Curse, +14% Damage', tone: 'positive' },
      { text: '-10 Luck', tone: 'negative' },
    ],
    unlockRequirement: 'Win Wave 20 on Danger 5',
    unlockShort: 'Win D5',
    accessory: { hueRotate: 300, saturate: 1.7, brightness: 1.05, rimColor: '#ff5c72', badgeType: 'chaos' },
  },

  // ---- 5 NEW ENGINEERING CHARACTERS (TURN 4) ----
  {
    id: 'grand_architect',
    name: 'Grand Architect',
    tagline: 'Commands ONE evolving Mega-Turret with its own shop.',
    startingWeapons: [],
    maxWeapons: 0,
    isArchitect: true,
    shopPriceMult: 2.0,
    statMods: { maxHp: 12, armor: 4, dodge: 10, pickupRange: 90, damagePct: -75 },
    specialTitle: 'Solo Mega-Turret',
    specialDescription: 'Starts at -75% Damage and pays 2× shop prices (only for him). Cannot equip weapons OR take self level-ups! Every level-up upgrades your single Mega-Turret, and your shop stocks 15 exclusive turret modules (Dual-Rail Barrel capped at 5).',
    statHighlights: [
      { text: 'Own custom UI, turret-only level-ups & 15 special shop items', tone: 'special' },
      { text: '-75% starting Damage · 2× personal shop prices', tone: 'negative' },
      { text: 'Turret evolves visually from Tier I → IV', tone: 'positive' },
    ],
    unlockRequirement: 'Get 1,000 Engineering kills & reach Wave 12',
    unlockShort: '1k eng kills',
    accessory: { hueRotate: 165, saturate: 1.35, brightness: 1.06, rimColor: '#45d9c6', badgeType: 'architect' },
  },
  {
    id: 'wrench_cat',
    name: 'Wrench Cat',
    tagline: 'Veteran turret mechanic & combat engineer.',
    startingWeapons: ['turret_wrench'],
    maxWeapons: 6,
    turretDmgMult: 1.3,
    turretFireRateMult: 1.25,
    statMods: { armor: 2, elementalDmg: 3, damagePct: -12 },
    specialTitle: 'Master Mechanic',
    specialDescription: 'Your summoned turrets deal +30% damage and fire 25% faster.',
    statHighlights: [
      { text: '+30% Turret Dmg & +25% Turret Fire Rate', tone: 'special' },
      { text: 'Starts with Turret Wrench', tone: 'positive' },
      { text: '-12% Personal Damage', tone: 'negative' },
    ],
    unlockRequirement: 'Get 300 Engineering kills',
    unlockShort: '300 eng kills',
    accessory: { hueRotate: 150, saturate: 1.25, brightness: 1.0, rimColor: '#45d9c6', badgeType: 'wrench' },
  },
  {
    id: 'tinkerer_cat',
    name: 'Tinkerer',
    tagline: 'Cheap Structures & buzzing Tesla coils.',
    startingWeapons: ['arc_coil', 'turret_wrench'],
    maxWeapons: 6,
    structureDiscount: true,
    extraStructureCap: 3,
    statMods: { elementalDmg: 4, aoeBonusPct: 14, maxHp: -4 },
    specialTitle: 'Structure Savant',
    specialDescription: 'Structures cost 30% less and you can deploy +3 extra Structures.',
    statHighlights: [
      { text: '-30% Structure prices & +3 Structure cap', tone: 'special' },
      { text: '+4 Elemental, +14% AoE Size', tone: 'positive' },
      { text: '-4 Max HP', tone: 'negative' },
    ],
    unlockRequirement: 'Buy 12 Structures across runs',
    unlockShort: '12 structures',
    accessory: { hueRotate: 185, saturate: 1.4, brightness: 1.12, rimColor: '#73e2ff', badgeType: 'tinkerer' },
  },
  {
    id: 'hive_keeper',
    name: 'Hive Keeper',
    tagline: 'Commands swarms of autonomous orbiting drones.',
    startingWeapons: ['drone_pod'],
    maxWeapons: 6,
    turretFireRateMult: 1.35,
    statMods: { attackSpeedPct: 14, damagePct: -12 },
    specialTitle: 'Drone Swarm',
    specialDescription: 'Engineering summons attack 35% faster and drones double up at Tier III+.',
    statHighlights: [
      { text: '+35% Engineering summon attack speed', tone: 'special' },
      { text: '-12% Direct Damage', tone: 'negative' },
    ],
    unlockRequirement: 'Get 750 Engineering kills',
    unlockShort: '750 eng kills',
    accessory: { hueRotate: 65, saturate: 1.4, brightness: 1.06, rimColor: '#ffd166', badgeType: 'hive' },
  },
  {
    id: 'fortress_cat',
    name: 'Fortress Cat',
    tagline: 'Starts with a free Healing Fountain bastion.',
    startingWeapons: ['turret_wrench', 'piston_crusher'],
    maxWeapons: 5,
    freeStartStructure: 'healing_fountain',
    statMods: { armor: 6, thorns: 12, healingBonusPct: 20, moveSpeedPct: -10 },
    specialTitle: 'Bastion Builder',
    specialDescription: 'Begins every run with a free Healing Fountain structure deployed.',
    statHighlights: [
      { text: 'Starts with 1 free Healing Fountain', tone: 'special' },
      { text: '+6 Armor, +12 Thorns, +20% Healing', tone: 'positive' },
      { text: '-10% Move Speed', tone: 'negative' },
    ],
    unlockRequirement: 'Buy 25 Structures & reach Wave 15',
    unlockShort: '25 struct + W15',
    accessory: { hueRotate: 12, saturate: 0.9, brightness: 0.95, rimColor: '#d9a468', badgeType: 'fortress' },
  },

  // ---- 10 NEW STAT-FOCUSED CATS (2 PER NEW STAT: DODGE, THORNS, DASH CD, HEALING BONUS, CURSE) ----
  {
    id: 'mirage_cat',
    name: 'Mirage Cat',
    tagline: 'Evades blows and zaps attackers on dodge.',
    startingWeapons: ['eclipse_dagger', 'runic_orbiter'],
    maxWeapons: 6,
    dodgeCounterSpark: true,
    statMods: { dodge: 24, maxHp: -4 },
    specialTitle: 'Counter Mirage (Dodge)',
    specialDescription: 'Every successful Dodge unleashes a retaliatory arcane spark.',
    statHighlights: [
      { text: 'Dodging fires a counter-bolt nearby', tone: 'special' },
      { text: '+24% Dodge', tone: 'positive' },
    ],
    unlockRequirement: 'Trigger 150 total Dodges',
    unlockShort: '150 dodges',
    accessory: { hueRotate: 200, saturate: 1.2, brightness: 1.22, rimColor: '#9cf0ff', badgeType: 'mirage' },
  },
  {
    id: 'slipstream_cat',
    name: 'Slipstream',
    tagline: 'Speed & Dash CD directly fuel Dodge.',
    startingWeapons: ['sawblade_yoyo', 'rivet_flak'],
    maxWeapons: 6,
    statMods: { dodge: 12, moveSpeedPct: 16, dashCooldownPct: 22, maxHp: -4 },
    specialTitle: 'Fluid Evasion (Dodge)',
    specialDescription: 'Gains +1% Dodge for every +3% Move Speed.',
    statHighlights: [
      { text: '+1% Dodge per +3% Move Speed', tone: 'special' },
      { text: '+16% Speed, +22% Dash Cooldown', tone: 'positive' },
      { text: '-4 Max HP', tone: 'negative' },
    ],
    unlockRequirement: 'Trigger 350 total Dodges',
    unlockShort: '350 dodges',
    accessory: { hueRotate: 145, saturate: 1.3, brightness: 1.12, rimColor: '#7ce85b', badgeType: 'slipstream' },
  },
  {
    id: 'cactus_melon',
    name: 'Cactus Melon',
    tagline: 'Living pincushion bursting needles on hit.',
    startingWeapons: ['thorny_vine', 'pulp_shotgun'],
    maxWeapons: 6,
    thornsReflectPct: 180,
    statMods: { thorns: 24, armor: 3, dodge: -10 },
    specialTitle: 'Needle Burst (Thorns)',
    specialDescription: 'High flat Thorns; taking contact damage stings attackers violently.',
    statHighlights: [
      { text: '+24 Thorns, +180% reflect', tone: 'positive' },
      { text: '-10% Dodge', tone: 'negative' },
    ],
    unlockRequirement: 'Deal 1,500 total Thorns damage',
    unlockShort: '1.5k thorns dmg',
    accessory: { hueRotate: 75, saturate: 1.4, brightness: 0.96, rimColor: '#5ee072', badgeType: 'cactus' },
  },
  {
    id: 'iron_bramble',
    name: 'Iron Bramble',
    tagline: 'Thorns scale directly with your Max HP.',
    startingWeapons: ['watermelon_hammer', 'thorny_vine'],
    maxWeapons: 6,
    statMods: { maxHp: 14, armor: 4, thorns: 10, moveSpeedPct: -10 },
    specialTitle: 'Living Armor (Thorns)',
    specialDescription: 'Gains +1 Thorns for every 2 Max HP you hold.',
    statHighlights: [
      { text: '+1 Thorns per 2 Max HP', tone: 'special' },
      { text: '+14 Max HP (before -25%), +4 Armor', tone: 'positive' },
      { text: '-10% Move Speed', tone: 'negative' },
    ],
    unlockRequirement: 'Deal 3,000 total Thorns damage',
    unlockShort: '3k thorns dmg',
    accessory: { hueRotate: 25, saturate: 0.75, brightness: 0.88, rimColor: '#b7c4d1', badgeType: 'bramble' },
  },
  {
    id: 'blink_cat',
    name: 'Blink Cat',
    tagline: 'Ultra-fast dashes releasing shockwaves.',
    startingWeapons: ['eclipse_dagger', 'prism_beam'],
    maxWeapons: 6,
    dashShockwave: true,
    statMods: { dashCooldownPct: 45, moveSpeedPct: 12, armor: -2 },
    specialTitle: 'Pulse Step (Dash CD)',
    specialDescription: 'Dashing emits a blasting shockwave that knocks back & hurts foes.',
    statHighlights: [
      { text: 'Dash creates a damaging shockwave', tone: 'special' },
      { text: '+45% Dash Cooldown recovery', tone: 'positive' },
      { text: '-2 Armor', tone: 'negative' },
    ],
    unlockRequirement: 'Perform 400 total Dashes',
    unlockShort: '400 dashes',
    accessory: { hueRotate: 235, saturate: 1.45, brightness: 1.15, rimColor: '#b37dff', badgeType: 'blink' },
  },
  {
    id: 'momentum_cat',
    name: 'Momentum',
    tagline: 'Dashing triggers a fierce fire-rate surge.',
    startingWeapons: ['juice_smg', 'dragon_pepper'],
    maxWeapons: 6,
    dashSurge: true,
    statMods: { dashCooldownPct: 35, critChance: 8, maxHp: -4 },
    specialTitle: 'Afterburn (Dash CD)',
    specialDescription: 'Dashing grants +40% Attack Speed for 2.2 seconds.',
    statHighlights: [
      { text: '+40% Attack Speed surge after dashing', tone: 'special' },
      { text: '+35% Dash Cooldown, +8% Crit', tone: 'positive' },
      { text: '-4 Max HP', tone: 'negative' },
    ],
    unlockRequirement: 'Perform 800 total Dashes',
    unlockShort: '800 dashes',
    accessory: { hueRotate: 15, saturate: 1.55, brightness: 1.1, rimColor: '#ff8243', badgeType: 'momentum' },
  },
  {
    id: 'medic_melon',
    name: 'Medic Melon',
    tagline: 'Team healer sharing warm green pulses.',
    startingWeapons: ['drone_pod', 'water_balloon'],
    maxWeapons: 6,
    medicTeamAura: true,
    statMods: { healingBonusPct: 50, hpRegen: 1.8, damagePct: -12 },
    specialTitle: 'Field Medic (Healing)',
    specialDescription: 'Periodically pulses AoE healing to yourself and co-op allies.',
    statHighlights: [
      { text: '+50% Healing Bonus & team heal aura', tone: 'special' },
      { text: '+1.8 HP Regen, -12% Damage', tone: 'positive' },
    ],
    unlockRequirement: 'Heal 2,500 total HP across runs',
    unlockShort: '2.5k HP healed',
    accessory: { hueRotate: 92, saturate: 1.15, brightness: 1.18, rimColor: '#7ce85b', badgeType: 'medic' },
  },
  {
    id: 'bloom_cat',
    name: 'Bloom Cat',
    tagline: 'Overhealing converts into temporary Shield HP.',
    startingWeapons: ['soul_lantern', 'frost_wand'],
    maxWeapons: 6,
    overhealShield: true,
    statMods: { healingBonusPct: 40, lifeSteal: 8, hpRegen: 1.2, damagePct: -10 },
    specialTitle: 'Vital Barrier (Healing)',
    specialDescription: 'Excess healing builds a glowing Shield barrier (up to 50% Max HP).',
    statHighlights: [
      { text: 'Overheal builds Shield HP barrier', tone: 'special' },
      { text: '+40% Healing Bonus, +8% Life Steal', tone: 'positive' },
      { text: '-10% Damage', tone: 'negative' },
    ],
    unlockRequirement: 'Heal 5,000 total HP across runs',
    unlockShort: '5k HP healed',
    accessory: { hueRotate: 315, saturate: 1.25, brightness: 1.12, rimColor: '#ff96b8', badgeType: 'bloom' },
  },
  {
    id: 'hex_cat',
    name: 'Hex Cat',
    tagline: 'Embraces high Curse for wicked power & drops.',
    startingWeapons: ['void_scythe', 'soul_lantern'],
    maxWeapons: 6,
    statMods: { curse: 18, damagePct: 16, harvest: 10 },
    specialTitle: 'Cursed Pact (Curse)',
    specialDescription: 'High Curse empowers all weapons (+1.5% Dmg per Curse) & seed value.',
    statHighlights: [
      { text: '+1.5% All Dmg per 1 Curse', tone: 'special' },
      { text: '+18 Curse (toughens foes slightly)', tone: 'negative' },
      { text: '+16% Dmg, +10 Harvest', tone: 'positive' },
    ],
    unlockRequirement: 'Reach Wave 14 with 15+ Curse',
    unlockShort: 'W14 15+ Curse',
    accessory: { hueRotate: 270, saturate: 1.65, brightness: 0.92, rimColor: '#b366ff', badgeType: 'hex' },
  },
  {
    id: 'omen_melon',
    name: 'Omen Melon',
    tagline: 'Cursed foes burst into shadow bolts on death.',
    startingWeapons: ['eclipse_dagger', 'magma_ring'],
    maxWeapons: 6,
    omenDeathBurst: true,
    statMods: { curse: 14, critChance: 10, maxHp: -4 },
    specialTitle: 'Reaping Omen (Curse)',
    specialDescription: 'Defeated enemies burst into seeking shadow bolts scaling w/ Curse.',
    statHighlights: [
      { text: 'Killed foes fire seeking shadow bolts', tone: 'special' },
      { text: '+14 Curse, +10% Crit', tone: 'positive' },
    ],
    unlockRequirement: 'Reach Wave 18 with 20+ Curse',
    unlockShort: 'W18 20+ Curse',
    accessory: { hueRotate: 290, saturate: 1.5, brightness: 0.85, rimColor: '#ff5c72', badgeType: 'omen' },
  },
  // ---- BLOB MADNESS SPECIAL CHARACTER ----
  {
    id: 'blobit',
    name: 'Blobit',
    tagline: 'Gelatinous pink legend leaving a slowing slime trail & bouncing Volleyball.',
    startingWeapons: ['volleyball'],
    maxWeapons: 6,
    slimyTrail: true,
    statMods: { maxHp: 8, rangedDmg: 4, moveSpeedPct: 8, dodge: 8, healingBonusPct: 12 },
    specialTitle: 'Slowing Slime Trail & Volleyball',
    specialDescription: 'Leaves a fading glossy pink slime trail behind as he moves that slows enemies by 38%. Starts with his exclusive Volleyball that bounces between enemies (1 to 4 bounces by tier)!',
    statHighlights: [
      { text: 'Leaves disappearing pink slime trail (38% slow)', tone: 'special' },
      { text: 'Exclusive Weapon: Volleyball (1→4 bounces by tier)', tone: 'special' },
      { text: '+6 Max HP (after -25%), +4 Ranged, +8% Dodge, +8% Spd', tone: 'positive' },
    ],
    unlockRequirement: 'Beat Wave 10 of Blob Madness',
    unlockShort: 'Clear Blob Madness',
    accessory: { hueRotate: -48, saturate: 1.38, brightness: 1.12, rimColor: '#ff7eb6', badgeType: 'blobit' },
  },
  // ---- TURN 7 NEW BONUS CHARACTERS ----
  {
    id: 'hypersonic',
    name: 'Hypersonic',
    tagline: '600% speed comet leaving elemental flames & double-damage blue dash fire.',
    startingWeapons: [],
    maxWeapons: 0,
    burningTrail: true,
    statMods: { moveSpeedPct: 500, elementalDmg: 10, dashCooldownPct: 45, dodge: 18, maxHp: -2 },
    specialTitle: '+500% Speed & Blue Dash Fire',
    specialDescription: 'Sprints at +500% Move Speed (600% total) leaving an animated multi-layer fire trail that scales strongly with Elemental Damage. Dashing erupts into a wide blue fire trail that deals 2× damage! Cannot equip weapons.',
    statHighlights: [
      { text: '600% total speed (+500% Move Speed)', tone: 'special' },
      { text: 'Animated fire trail scales with Elemental Damage', tone: 'special' },
      { text: 'Dash leaves wide blue fire trail (2× damage)', tone: 'special' },
      { text: 'No weapons allowed (shop hides all weapons)', tone: 'negative' },
    ],
    unlockRequirement: 'Reach +60% Move Speed in a single run',
    unlockShort: 'Hit +60% Speed',
    accessory: { hueRotate: 25, saturate: 1.75, brightness: 1.15, rimColor: '#38bdf8', badgeType: 'hypersonic' },
  },
  {
    id: 'phantasm',
    name: 'Phantasm',
    tagline: 'Shatters into 6 running decoys whenever struck.',
    startingWeapons: ['eclipse_dagger', 'prism_beam'],
    maxWeapons: 6,
    illusionBurst: true,
    statMods: { dodge: 14, moveSpeedPct: 12, elementalDmg: 4, maxHp: 4 },
    specialTitle: 'Mirror Mirage (6 Illusions)',
    specialDescription: 'Whenever Phantasm takes damage, 6 illusory copies sprint outward in random directions for 5 seconds. Enemies aggressively target and attack the illusions instead of you!',
    statHighlights: [
      { text: 'On hit: spawns 6 targetable illusions for 5s', tone: 'special' },
      { text: 'Enemies attack your illusions instead of you', tone: 'special' },
      { text: '+14% Dodge, +12% Speed, +4 Elem Dmg', tone: 'positive' },
    ],
    unlockRequirement: 'Beat Wave 10 of Mirror Arena',
    unlockShort: 'Clear Mirror Arena',
    accessory: { hueRotate: 195, saturate: 1.45, brightness: 1.12, rimColor: '#9cf2ff', badgeType: 'phantasm' },
  },
  {
    id: 'new_mech',
    name: 'The New Mech',
    tagline: 'Pilotable battle mech that builds itself as waves climb.',
    startingWeapons: [],
    maxWeapons: 0,
    isNewMech: true,
    statMods: { maxHp: 12, armor: 5, meleeDmg: 6, rangedDmg: 6, aoeBonusPct: 10 },
    specialTitle: 'Progressive Mech Evolutions',
    specialDescription: 'No weapons allowed — grows new mech parts mid-run! Starts with The Old Mech’s rapid-punching Right Arm. Wave 5 unlocks Left Arm cannon. Wave 10 unlocks Mechanical Legs (replaces Dash with once-per-wave 10s Sky Flight dropping bombs every 2s). Wave 15 (Standard/Endless) unlocks the Helmet (bombs every 1s with +100% blast size)!',
    statHighlights: [
      { text: 'W1: Fast Right-Arm Punch · W5: Left-Arm Projectiles', tone: 'special' },
      { text: 'W10: Legs — Dash becomes 10s Sky Flight (1/wave, 2s bombs)', tone: 'special' },
      { text: 'W15 (Std/Endless): Helmet (1s bombs, +100% blast size)', tone: 'special' },
      { text: 'No weapons allowed (shop hides all weapons)', tone: 'negative' },
    ],
    unlockRequirement: 'Beat Wave 10 of The Junkyard',
    unlockShort: 'Clear The Junkyard',
    accessory: { hueRotate: -8, saturate: 1.1, brightness: 1.02, rimColor: '#ffaa44', badgeType: 'new_mech' },
  },
  // ---- TURN 8 NEW BONUS CHARACTER ----
  {
    id: 'gym_bro_cat',
    name: 'Gym Bro Cat',
    tagline: 'Slow starter whose muscles explode in size and power every few waves. He missed leg day.',
    startingWeapons: ['watermelon_hammer'],
    maxWeapons: 6,
    gymMuscle: true,
    statMods: { moveSpeedPct: -50, maxHp: 12, meleeDmg: 6, armor: 3 },
    specialTitle: 'Muscle Growth & Mid-Wave Smash',
    specialDescription: 'He missed leg day. Starts at -50% Move Speed, but grows visibly bigger muscles cumulatively: W3 +15% Dmg, W6 +15%, W10 +15%, W14 +20%, W18 +25%, W20 +50% (+140% total!) & -25% Speed. Halfway through every wave he smashes the ground for a full-map shockwave scaling with his muscle size!',
    statHighlights: [
      { text: 'W3/6/10/14/18/20: +15/+15/+15/+20/+25/+50% Dmg (+140% max)', tone: 'special' },
      { text: 'Mid-wave muscle smash: full-map shockwave', tone: 'special' },
      { text: 'Starts -50% Speed (W20 adds -25% Speed)', tone: 'negative' },
      { text: 'Visibly larger muscle model each milestone · He missed leg day', tone: 'positive' },
    ],
    unlockRequirement: 'Beat Wave 10 of The Gym',
    unlockShort: 'Clear The Gym',
    accessory: { hueRotate: -16, saturate: 1.28, brightness: 1.06, rimColor: '#ef4444', badgeType: 'gym_bro_cat' },
  },
  // ---- TURN 9 VS MODE REWARD CHARACTER ----
  {
    id: 'trickster',
    name: 'Trickster',
    tagline: 'Jester card-slinger who baffles foes into wandering aimlessly.',
    startingWeapons: ['deck_of_cards'],
    maxWeapons: 6,
    isTrickster: true,
    statMods: { confusion: 20, critChance: 10, moveSpeedPct: 10, maxHp: -4, armor: -1 },
    specialTitle: 'Deck of Cards & Confusion',
    specialDescription: 'Exclusive ??? class! Starts with 20% Confusion and his spinning Deck of Cards. Every ??? weapon boosts Confusion further — making enemies wander aimlessly on hit!',
    statHighlights: [
      { text: 'Starts with 20% Confusion', tone: 'special' },
      { text: 'Exclusive Weapon: Deck of Cards (class: ???)', tone: 'special' },
      { text: '3 exclusive Confusion items (T2, T3, T4)', tone: 'positive' },
      { text: '-4 Max HP, -1 Armor', tone: 'negative' },
    ],
    unlockRequirement: 'Play & complete VS Mode 5 times',
    unlockShort: '5 VS matches',
    accessory: { hueRotate: 285, saturate: 1.55, brightness: 1.1, rimColor: '#f0abfc', badgeType: 'trickster' },
  },
  // ---- TURN 10 BOSS RUSH REWARD CHARACTER ----
  {
    id: 'final_melon',
    name: 'The Final Melon',
    tagline: 'Sovereign shifter who transforms into all 11 bosses for 10s.',
    startingWeapons: ['prism_beam', 'void_scythe'],
    maxWeapons: 6,
    isFinalMelon: true,
    statMods: { maxHp: 14, damagePct: 18, armor: 2, moveSpeedPct: -8 },
    specialTitle: 'Boss Transformation (Replaces Dash)',
    specialDescription: 'Has no Dash! Once per wave, press your Dash key to transform into any of the 11 bosses — including Chrono-Rind Sovereign — for 10 seconds with their exact look, full boss HP, and updated signature attacks! Full heals to normal Max HP when reverting.',
    statHighlights: [
      { text: 'Replaces Dash: Morph into any of 11 bosses (10s, 1×/wave)', tone: 'special' },
      { text: 'Includes Chrono-Rind Sovereign & updated boss kits', tone: 'special' },
      { text: 'Full heals to normal Max HP after reverting', tone: 'positive' },
      { text: 'No Dash · -8% Move Speed', tone: 'negative' },
    ],
    unlockRequirement: 'Clear Boss Rush (all 11 waves)',
    unlockShort: 'Clear Boss Rush',
    accessory: { hueRotate: 32, saturate: 1.45, brightness: 1.12, rimColor: '#ffd166', badgeType: 'final_melon' },
  },
  // ---- NEW CHALLENGE-UNLOCK CHARACTERS ----
  {
    id: 'fuel_technician',
    name: 'Fuel Technician',
    tagline: 'Support engineer who drenches foes in gasoline to supercharge fire.',
    startingWeapons: ['can_of_gasoline'],
    maxWeapons: 6,
    isFuelTechnician: true,
    statMods: { maxHp: 8, elementalDmg: 3, moveSpeedPct: 6, armor: 1 },
    specialTitle: 'Can of Gasoline & Team Ignition',
    specialDescription: 'Pours animated gasoline coating foes, bosses, and VS players in Fueled, then smacks them with the can! Fire weapons hitting Fueled targets trigger Double Burning (2× dmg, 2× duration, rapid spread). Every Fuel Technician multiplies teammates’ burn damage by 1.25× (stacks!).',
    statHighlights: [
      { text: 'Exclusive Weapon: Can of Gasoline (class: Support)', tone: 'special' },
      { text: 'Fueled + Fire = Double Burning (2× dmg & duration)', tone: 'special' },
      { text: 'Team aura: 1.25× burn damage per Fuel Tech (stacks)', tone: 'positive' },
      { text: '+6 Max HP, +3 Elem Dmg, +6% Speed', tone: 'positive' },
    ],
    unlockRequirement: 'Apply 100 burns or deal 300 burning ticks',
    unlockShort: '100 burns / 300 ticks',
    accessory: { hueRotate: 22, saturate: 1.35, brightness: 1.0, rimColor: '#fb923c', badgeType: 'fuel_technician' },
  },
  {
    id: 'forest_burner',
    name: 'Forest Burner',
    tagline: 'Pyro specialist wielding a roaring animated flamethrower.',
    startingWeapons: ['flamethrower'],
    maxWeapons: 6,
    isForestBurner: true,
    statMods: { elementalDmg: 5, aoeBonusPct: 16, maxHp: -2, armor: -1 },
    specialTitle: 'Blazing Roar & Fuel Synergy',
    specialDescription: 'Exclusive Flamethrower shoots detailed roaring fire dealing light direct damage — scorching foes and bosses with 7.5s AoE burning every second! Hitting Fueled targets ignites Double Burning that spreads rapidly without chaining forever.',
    statHighlights: [
      { text: 'Exclusive Weapon: Flamethrower (7.5s AoE burn)', tone: 'special' },
      { text: 'Light direct hit dmg + strong crackling burn DoT', tone: 'special' },
      { text: '+5 Elem Dmg, +16% AoE Size', tone: 'positive' },
      { text: '-2 Max HP, -1 Armor', tone: 'negative' },
    ],
    unlockRequirement: 'Defeat 40 burning enemies',
    unlockShort: '40 burning kills',
    accessory: { hueRotate: -24, saturate: 1.5, brightness: 1.06, rimColor: '#ff5229', badgeType: 'forest_burner' },
  },
  {
    id: 'brewster',
    name: 'Brewster',
    tagline: 'Lab-coat chemist whose shop holds only his 4 bespoke potions.',
    startingWeapons: ['healing_potion', 'acid_flask'],
    maxWeapons: 6,
    isBrewster: true,
    statMods: { healingBonusPct: 22, elementalDmg: 3, moveSpeedPct: 6, dodge: 5 },
    specialTitle: 'Master Alchemist (4 Exclusive Potions)',
    specialDescription: 'Wears lab coat & goggles. Shop & VS draft strictly offer only his 4 Support potions: Healing Potion (fixed 1.5s CD, heals teammates 4% HP & splashes foes), Acid Flask (melts armor, cleanses burn/fuel & boosts ally atk spd), Frost Vial (bouncing chill shards + ally Cryo Shield), and Volatile Brew (blast/spark/confuse + cleanses freeze/confusion & grants Haste).',
    statHighlights: [
      { text: 'Shop offers only 4 Support potions (attack + team buffs)', tone: 'special' },
      { text: '4 exclusive potion items (T1, T2, T3, T4)', tone: 'special' },
      { text: 'Healing Potion: fixed 1.5s CD, 4% ally heal', tone: 'positive' },
      { text: '+22% Healing Bonus, +3 Elem, +6% Speed', tone: 'positive' },
    ],
    unlockRequirement: 'Heal 2,000 HP & defeat 3 bosses',
    unlockShort: '2k heal + 3 bosses',
    accessory: { hueRotate: 132, saturate: 1.3, brightness: 1.12, rimColor: '#38ef7d', badgeType: 'brewster' },
  },
  // ---- 8 BRAND-NEW SIGNATURE CHARACTERS ----
  {
    id: 'conductor_vex',
    name: 'Conductor Vex',
    tagline: 'Battle-symphony maestro with an exclusive 4-instrument shop.',
    startingWeapons: ['metronome_rapier', 'bass_trombone', 'tesla_violin', 'grand_pipe_organ'],
    maxWeapons: 6,
    isExclusiveShop: true,
    dashAbility: 'drop_beat',
    statMods: { attackSpeedPct: 10, healingBonusPct: 16, elementalDmg: 3, dashCooldownPct: 10 },
    specialTitle: 'Drop the Beat + Symphony Shop',
    specialDescription: 'Shop & VS draft strictly offer only his 4 Symphony instruments (Metronome Rapier, Bass Trombone, Tesla Violin, Grand Pipe Organ) + 4 Encore items! Replaces Dash with Drop the Beat: emits 3 pulsing tempo rings boosting ally Atk Spd & Shields while bouncing foes off-beat.',
    statHighlights: [
      { text: 'Exclusive Symphony Shop (4 instruments + 4 items)', tone: 'special' },
      { text: 'Dash -> Drop the Beat (3-pulse tempo shockwave)', tone: 'special' },
      { text: 'Metronome Rapier empowers ally Crit every 4th beat', tone: 'positive' },
      { text: '+10% AtkSpd, +16% Heal, +3 Elem, +10% DashCD', tone: 'positive' },
    ],
    unlockRequirement: 'Dash 60 times & heal 1,500 HP',
    unlockShort: '60 dash + 1.5k heal',
    accessory: { hueRotate: 42, saturate: 1.25, brightness: 1.08, rimColor: '#fbbf24', badgeType: 'conductor_vex' },
  },
  {
    id: 'magneto_pup',
    name: 'Magneto-Pup',
    tagline: 'Polarity-flipping gauss hound with rail-lance & vortex disc.',
    startingWeapons: ['coil_rail_lance', 'scrap_vortex_disc'],
    maxWeapons: 6,
    dashAbility: 'polarity_flip',
    statMods: { pickupRange: 120, armor: 2, knockbackPct: 24, rangedDmg: 3 },
    specialTitle: 'Polarity Flip (North / South Aura)',
    specialDescription: 'Replaces Dash with Polarity Flip: switches between North (pulls pickups & weak foes inward while granting shield) and South (blasts enemies, rivals & enemy projectiles violently outward!). Starts with Gravity tech weapons.',
    statHighlights: [
      { text: 'Dash -> Polarity Flip (North pull / South blast)', tone: 'special' },
      { text: '2 exclusive Gravity weapons (Rail-Lance & Vortex Disc)', tone: 'special' },
      { text: 'South pulse deflects nearby enemy bullets!', tone: 'positive' },
      { text: '+120 Magnet, +2 Armor, +24% KB, +3 Ranged', tone: 'positive' },
    ],
    unlockRequirement: 'Collect 1,200 Seeds & 120 Engineering kills',
    unlockShort: '1.2k seeds + 120 eng',
    accessory: { hueRotate: 196, saturate: 1.4, brightness: 1.1, rimColor: '#38bdf8', badgeType: 'magneto_pup' },
  },
  {
    id: 'origami_ronin',
    name: 'Origami Ronin',
    tagline: 'Paper-fold samurai with an exclusive 4-weapon Origami shop.',
    startingWeapons: ['shuriken_flock', 'paper_crane_swarm', 'folded_katana', 'kabuto_fan'],
    maxWeapons: 6,
    isExclusiveShop: true,
    dashAbility: 'thousand_fold',
    statMods: { dodge: 12, critChance: 10, moveSpeedPct: 14, meleeDmg: 3 },
    specialTitle: 'Thousand Fold + Origami Shop',
    specialDescription: 'Shop & VS draft strictly offer only his 4 Origami weapons (Shuriken Flock, Paper Crane Swarm, Folded Katana, Kabuto Fan) + 4 Paper-Fold items! Replaces Dash with Thousand Fold: transforms into a razor crane slicing enemies with ink petals.',
    statHighlights: [
      { text: 'Exclusive Origami Shop (4 weapons + 4 items)', tone: 'special' },
      { text: 'Dash -> Thousand Fold (slicing paper crane dash)', tone: 'special' },
      { text: 'Katana marks foes; 3 marks trigger Fold Burst!', tone: 'positive' },
      { text: '+12% Dodge, +10% Crit, +14% Spd, +3 Melee', tone: 'positive' },
    ],
    unlockRequirement: 'Reach Wave 8 melee-only or trigger 60 dodges',
    unlockShort: 'Melee W8 or 60 dodge',
    accessory: { hueRotate: -28, saturate: 1.18, brightness: 1.18, rimColor: '#fb7185', badgeType: 'origami_ronin' },
  },
  {
    id: 'chrono_chef',
    name: 'Chrono-Chef',
    tagline: 'Time-bending cook dropping brass timer domes & hot baguettes.',
    startingWeapons: ['baguette_mortar', 'pizza_cutter'],
    maxWeapons: 6,
    dashAbility: 'oven_dome',
    statMods: { maxHp: 14, aoeBonusPct: 16, elementalDmg: 3, healingBonusPct: 12 },
    specialTitle: 'Flash Freeze Oven (Timer Dome)',
    specialDescription: 'Replaces Dash with Flash Freeze Oven: drops a ticking brass dome that heavily slows & sizzles enemies inside, then DING! erupts into a golden soufflé blast that heals nearby allies! Wields Baguette Mortar & Spinning Pizza Cutter.',
    statHighlights: [
      { text: 'Dash -> Oven Dome (slow-cook + soufflé heal blast)', tone: 'special' },
      { text: '2 exclusive Culinary weapons (Baguette & Pizza Cutter)', tone: 'special' },
      { text: 'Dome DING heals allies inside for 10% Max HP', tone: 'positive' },
      { text: '+14 Max HP, +16% AoE, +3 Elem, +12% Heal', tone: 'positive' },
    ],
    unlockRequirement: 'Forge 2 Tier IV merges or heal 3,500 HP',
    unlockShort: '2 T4 or 3.5k heal',
    accessory: { hueRotate: 26, saturate: 1.28, brightness: 1.12, rimColor: '#f97316', badgeType: 'chrono_chef' },
  },
  {
    id: 'captain_barnacle',
    name: 'Captain Barnacle',
    tagline: 'Deep-sea corsair with an exclusive 4-weapon Nautical shop.',
    startingWeapons: ['anchor_flail', 'broadside_cannon', 'harpoon_repeater', 'kraken_bell'],
    maxWeapons: 6,
    isExclusiveShop: true,
    dashAbility: 'tidal_surge',
    statMods: { armor: 4, maxHp: 16, damagePct: 10, knockbackPct: 20 },
    specialTitle: 'Tidal Surge + Nautical Shop',
    specialDescription: 'Shop & VS draft strictly offer only his 4 Nautical weapons (Anchor Flail, Broadside Cannon, Harpoon Repeater, Kraken Tentacle Bell) + 4 Sea-Chest items! Replaces Dash with Tidal Surge: rides a roaring ocean wave crest leaving slowing brine pools.',
    statHighlights: [
      { text: 'Exclusive Nautical Shop (4 weapons + 4 items)', tone: 'special' },
      { text: 'Dash -> Tidal Surge (wave ride + brine pools)', tone: 'special' },
      { text: 'Kraken Bell erupts tentacles under enemies', tone: 'positive' },
      { text: '+4 Armor, +16 HP, +10% Dmg, +20% KB', tone: 'positive' },
    ],
    unlockRequirement: 'Defeat 5 bosses across any runs',
    unlockShort: '5 bosses defeated',
    accessory: { hueRotate: 168, saturate: 1.35, brightness: 0.98, rimColor: '#2dd4bf', badgeType: 'captain_barnacle' },
  },
  {
    id: 'solaris_prism',
    name: 'Solaris Prism',
    tagline: 'Sun-mirror knight whose floating prisms refract & split lasers.',
    startingWeapons: ['helios_beam_lance', 'prism_chakram'],
    maxWeapons: 6,
    isSolaris: true,
    dashAbility: 'eclipse_lens',
    statMods: { elementalDmg: 4, critChance: 10, dashCooldownPct: 14, moveSpeedPct: 6 },
    specialTitle: 'Prism Satellites & Eclipse Lens',
    specialDescription: 'Maintains 3 floating golden Prism Satellites around her. Her shots passing near a Prism REFRACT into twin rainbow sunbeams (+35% dmg)! Replaces Dash with Eclipse Lens: orbits all 3 Prisms tightly while sweeping a 360° solar cross-beam.',
    statHighlights: [
      { text: '3 floating Prisms split & amplify her projectiles', tone: 'special' },
      { text: 'Dash -> Eclipse Lens (rotating 360° cross-beam)', tone: 'special' },
      { text: '2 exclusive Solar weapons (Beam Lance & Chakram)', tone: 'positive' },
      { text: '+4 Elem, +10% Crit, +14% DashCD, +6% Spd', tone: 'positive' },
    ],
    unlockRequirement: 'Unlock Danger 1 or score 80 Frost kills',
    unlockShort: 'D1 or 80 Frost kills',
    accessory: { hueRotate: 52, saturate: 1.55, brightness: 1.2, rimColor: '#fde047', badgeType: 'solaris_prism' },
  },
  {
    id: 'bone_dj',
    name: 'Bone-DJ',
    tagline: 'Rave necromancer summoning neon backup skeleton dancers.',
    startingWeapons: ['vinyl_disc_launcher', 'mic_stand_scythe'],
    maxWeapons: 6,
    isBoneDj: true,
    dashAbility: 'bass_drop',
    statMods: { attackSpeedPct: 12, dodge: 8, curse: 6, moveSpeedPct: 8 },
    specialTitle: 'Vinyl Hype & Bass Drop Graveyard',
    specialDescription: 'Every defeat/VS hit charges his Vinyl Hype Meter! At 100%, summons a neon Backup Skeleton Dancer (up to 4) that orbits and fires skulls! Replaces Dash with Bass Drop Graveyard: slams EQ turntables knocking foes away & supercharging all dancers.',
    statHighlights: [
      { text: 'Hype Meter summons up to 4 Skeleton Dancers', tone: 'special' },
      { text: 'Dash -> Bass Drop (EQ shockwave + dancer overdrive)', tone: 'special' },
      { text: '2 exclusive Rave weapons (Vinyl Disc & Mic Scythe)', tone: 'positive' },
      { text: '+12% AtkSpd, +8% Dodge, +6 Curse, +8% Spd', tone: 'positive' },
    ],
    unlockRequirement: 'Defeat 800 enemies or finish 2 VS matches',
    unlockShort: '800 kills or 2 VS',
    accessory: { hueRotate: 280, saturate: 1.6, brightness: 1.15, rimColor: '#e879f9', badgeType: 'bone_dj' },
  },
  {
    id: 'tecton',
    name: 'Tecton',
    tagline: 'Volcanic mole-knight who tunnels underground & cracks the floor.',
    startingWeapons: ['magma_bore_drill', 'seismic_fault_hammer'],
    maxWeapons: 6,
    dashAbility: 'burrow',
    statMods: { maxHp: 22, armor: 5, meleeDmg: 4, knockbackPct: 28 },
    specialTitle: 'Subterranean Burrow (Magma Eruption)',
    specialDescription: 'Replaces Dash with Subterranean Burrow: dives underground (invulnerable while steering a glowing magma trench!) for 1.2s, then erupts in a volcanic geyser knocking foes airborne & shattering armor! Wields Magma Bore Drill & Seismic Fault Hammer.',
    statHighlights: [
      { text: 'Dash -> Burrow (invulnerable tunnel + magma erupt)', tone: 'special' },
      { text: '2 exclusive Volcanic weapons (Drill & Fault Hammer)', tone: 'special' },
      { text: 'Hammer slams send splitting lava fissures forward', tone: 'positive' },
      { text: '+22 HP, +5 Armor, +4 Melee, +28% KB', tone: 'positive' },
    ],
    unlockRequirement: 'Take 3,000 dmg or deal 500 Thorns dmg',
    unlockShort: '3k dmg or 500 thorns',
    accessory: { hueRotate: -18, saturate: 1.45, brightness: 0.94, rimColor: '#f97316', badgeType: 'tecton' },
  },
];

/** Returns Gym Bro Cat muscle stage (0..6) and cumulative damage/speed modifiers for a given wave. */
export function getGymMuscleStage(wave: number): number {
  if (wave >= 20) return 6;
  if (wave >= 18) return 5;
  if (wave >= 14) return 4;
  if (wave >= 10) return 3;
  if (wave >= 6) return 2;
  if (wave >= 3) return 1;
  return 0;
}

export function getGymMuscleBonuses(stage: number): {
  damagePct: number;
  moveSpeedPct: number;
  smashMult: number;
  label: string;
} {
  switch (stage) {
    case 1: return { damagePct: 15, moveSpeedPct: 0, smashMult: 1.45, label: 'PUMPED' };
    case 2: return { damagePct: 30, moveSpeedPct: 0, smashMult: 2.0, label: 'SWOLE' };
    case 3: return { damagePct: 45, moveSpeedPct: 0, smashMult: 2.75, label: 'RIPPED' };
    case 4: return { damagePct: 65, moveSpeedPct: 0, smashMult: 3.7, label: 'HUGE' };
    case 5: return { damagePct: 90, moveSpeedPct: 0, smashMult: 4.9, label: 'MASSIVE' };
    case 6: return { damagePct: 140, moveSpeedPct: -25, smashMult: 6.8, label: 'MR. OLYMPIA' };
    default: return { damagePct: 0, moveSpeedPct: 0, smashMult: 1.0, label: 'ROOKIE' };
  }
}

export const CHARACTER_MAP: Record<CharacterId, CharacterDef> = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, c])
) as Record<CharacterId, CharacterDef>;

// 25 UNIQUE WEAPONS (Original 12 + 3 Engineering + 10 Arcane/Mechanical/Fire/Shadow)
export const WEAPONS: WeaponDef[] = [
  // ---- ORIGINAL 12 ----
  {
    id: 'seed_rifle',
    name: 'Seed Rifle',
    kind: 'ranged',
    sets: ['seed', 'melon'],
    tags: ['Ranged', 'Precise'],
    baseDamage: 14,
    cooldown: 0.42,
    range: 420,
    basePrice: 18,
    color: '#c9a980',
    accent: '#4a3d2b',
    scalingStat: 'rangedDmg',
    scalingRatio: 1.0,
    projectileSpeed: 740,
    knockback: 90,
    critMult: 1.8,
    shortDesc: 'Crisp seed-spitting rifle',
    upgradePath: [
      { damage: 14, cooldown: 0.42, extraLabel: '0 pierce' },
      { damage: 20, cooldown: 0.37, extraLabel: '1 pierce' },
      { damage: 29, cooldown: 0.32, extraLabel: '2 pierce' },
      { damage: 42, cooldown: 0.27, extraLabel: '3 pierce' },
    ],
  },
  {
    id: 'water_balloon',
    name: 'Water Balloon',
    kind: 'ranged',
    sets: ['splash', 'melon'],
    tags: ['Elemental', 'Bounce'],
    baseDamage: 18,
    cooldown: 0.92,
    range: 450,
    basePrice: 22,
    color: '#5cc4ff',
    accent: '#d4f3ff',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.15,
    projectileSpeed: 420,
    bounces: 2,
    aoeRadius: 68,
    knockback: 140,
    critMult: 1.6,
    shortDesc: 'Bouncing splash water balloon',
    upgradePath: [
      { damage: 18, cooldown: 0.92, extraLabel: '2 bounces · 68px AoE' },
      { damage: 26, cooldown: 0.84, extraLabel: '3 bounces · 80px AoE' },
      { damage: 38, cooldown: 0.76, extraLabel: '4 bounces · 94px AoE' },
      { damage: 56, cooldown: 0.68, extraLabel: '5 bounces · 110px AoE' },
    ],
  },
  {
    id: 'rind_slicer',
    name: 'Rind Slicer',
    kind: 'melee',
    sets: ['blade', 'melon'],
    tags: ['Melee', 'Cleave'],
    baseDamage: 22,
    cooldown: 0.56,
    range: 112,
    basePrice: 20,
    color: '#8ee66e',
    accent: '#f24b6a',
    scalingStat: 'meleeDmg',
    scalingRatio: 1.2,
    arcWidth: 1.45,
    knockback: 185,
    critMult: 2.0,
    shortDesc: 'Wide crescent rind cleave',
    upgradePath: [
      { damage: 22, cooldown: 0.56, extraLabel: '145° arc' },
      { damage: 32, cooldown: 0.5, extraLabel: '165° arc' },
      { damage: 46, cooldown: 0.44, extraLabel: '185° arc' },
      { damage: 66, cooldown: 0.38, extraLabel: '205° arc' },
    ],
  },
  {
    id: 'juice_smg',
    name: 'Juice SMG',
    kind: 'ranged',
    sets: ['seed', 'splash'],
    tags: ['Ranged', 'Rapid'],
    baseDamage: 9,
    cooldown: 0.21,
    range: 340,
    basePrice: 23,
    color: '#f24b6a',
    accent: '#ffd166',
    scalingStat: 'rangedDmg',
    scalingRatio: 0.65,
    projectileSpeed: 680,
    spread: 0.14,
    knockback: 50,
    critMult: 1.6,
    shortDesc: 'Rapid-fire pulp spray',
    upgradePath: [
      { damage: 9, cooldown: 0.21, extraLabel: '4.7/s' },
      { damage: 13, cooldown: 0.18, extraLabel: '5.5/s' },
      { damage: 19, cooldown: 0.155, extraLabel: '6.4/s' },
      { damage: 27, cooldown: 0.13, extraLabel: '7.7/s' },
    ],
  },
  {
    id: 'melon_slingshot',
    name: 'Slingshot',
    kind: 'ranged',
    sets: ['seed', 'heavy'],
    tags: ['Ranged', 'Bounce'],
    baseDamage: 15,
    cooldown: 0.62,
    range: 390,
    basePrice: 19,
    color: '#a87643',
    accent: '#82d95c',
    scalingStat: 'rangedDmg',
    scalingRatio: 0.9,
    projectileSpeed: 610,
    bounces: 1,
    knockback: 110,
    critMult: 1.8,
    shortDesc: 'Ricocheting garden slingshot',
    upgradePath: [
      { damage: 15, cooldown: 0.62, extraLabel: '1 bounce' },
      { damage: 22, cooldown: 0.56, extraLabel: '2 bounces' },
      { damage: 32, cooldown: 0.5, extraLabel: '3 bounces' },
      { damage: 46, cooldown: 0.44, extraLabel: '4 bounces' },
    ],
  },
  {
    id: 'thorny_vine',
    name: 'Thorny Vine',
    kind: 'melee',
    sets: ['blade', 'melon'],
    tags: ['Melee', 'Whip'],
    baseDamage: 17,
    cooldown: 0.46,
    range: 148,
    basePrice: 21,
    color: '#3fae63',
    accent: '#9cf075',
    scalingStat: 'meleeDmg',
    scalingRatio: 1.0,
    arcWidth: 0.8,
    knockback: 150,
    critMult: 1.9,
    shortDesc: 'Long-reach snapping whip',
    upgradePath: [
      { damage: 17, cooldown: 0.46, extraLabel: '148px reach' },
      { damage: 25, cooldown: 0.41, extraLabel: '164px reach' },
      { damage: 36, cooldown: 0.36, extraLabel: '180px reach' },
      { damage: 52, cooldown: 0.31, extraLabel: '198px reach' },
    ],
  },
  {
    id: 'pulp_shotgun',
    name: 'Pulp Shotgun',
    kind: 'ranged',
    sets: ['heavy', 'seed'],
    tags: ['Ranged', 'Spread'],
    baseDamage: 8,
    cooldown: 0.98,
    range: 270,
    basePrice: 26,
    color: '#b85a35',
    accent: '#ffd166',
    scalingStat: 'rangedDmg',
    scalingRatio: 0.55,
    projectileSpeed: 620,
    pelletCount: 5,
    spread: 0.48,
    knockback: 135,
    critMult: 1.65,
    shortDesc: '5-pellet close blast',
    upgradePath: [
      { damage: 8, cooldown: 0.98, extraLabel: '5 pellets' },
      { damage: 12, cooldown: 0.88, extraLabel: '6 pellets' },
      { damage: 17, cooldown: 0.78, extraLabel: '7 pellets' },
      { damage: 24, cooldown: 0.68, extraLabel: '8 pellets' },
    ],
  },
  {
    id: 'seed_mortar',
    name: 'Seed Mortar',
    kind: 'ranged',
    sets: ['heavy', 'fire'],
    tags: ['Elemental', 'Mortar'],
    baseDamage: 32,
    cooldown: 1.38,
    range: 520,
    basePrice: 30,
    color: '#6b7a6e',
    accent: '#f2784b',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.3,
    aoeRadius: 96,
    knockback: 230,
    critMult: 1.75,
    shortDesc: 'Lobbed explosive melon bomb',
    upgradePath: [
      { damage: 32, cooldown: 1.38, extraLabel: '96px blast' },
      { damage: 46, cooldown: 1.24, extraLabel: '112px blast' },
      { damage: 66, cooldown: 1.1, extraLabel: '128px blast' },
      { damage: 94, cooldown: 0.96, extraLabel: '148px blast' },
    ],
  },
  {
    id: 'laser_cucumber',
    name: 'Laser Melon',
    kind: 'ranged',
    sets: ['frost', 'arcane'],
    tags: ['Elemental', 'Pierce'],
    baseDamage: 16,
    cooldown: 0.68,
    range: 500,
    basePrice: 30,
    color: '#49c98d',
    accent: '#a6f8ff',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.0,
    projectileSpeed: 980,
    pierce: 4,
    knockback: 70,
    critMult: 1.85,
    shortDesc: 'Piercing neon garden beam',
    upgradePath: [
      { damage: 16, cooldown: 0.68, extraLabel: '4 pierce' },
      { damage: 23, cooldown: 0.6, extraLabel: '5 pierce' },
      { damage: 34, cooldown: 0.52, extraLabel: '7 pierce' },
      { damage: 48, cooldown: 0.45, extraLabel: '9 pierce' },
    ],
  },
  {
    id: 'watermelon_hammer',
    name: 'Melon Hammer',
    kind: 'melee',
    sets: ['heavy', 'blade'],
    tags: ['Melee', 'Slam'],
    baseDamage: 34,
    cooldown: 1.18,
    range: 138,
    basePrice: 32,
    color: '#3c8032',
    accent: '#f24b6a',
    scalingStat: 'meleeDmg',
    scalingRatio: 1.35,
    arcWidth: 1.8,
    shockwaveRadius: 96,
    knockback: 310,
    critMult: 2.0,
    shortDesc: 'Heavy slam + shockwave',
    upgradePath: [
      { damage: 34, cooldown: 1.18, extraLabel: '96px shockwave' },
      { damage: 50, cooldown: 1.08, extraLabel: '112px shockwave' },
      { damage: 72, cooldown: 0.96, extraLabel: '128px shockwave' },
      { damage: 102, cooldown: 0.85, extraLabel: '150px shockwave' },
    ],
  },
  {
    id: 'frost_wand',
    name: 'Frost Wand',
    kind: 'ranged',
    sets: ['frost', 'arcane'],
    tags: ['Elemental', 'Chill'],
    baseDamage: 15,
    cooldown: 0.62,
    range: 410,
    basePrice: 28,
    color: '#73e2ff',
    accent: '#d8f6ff',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.1,
    projectileSpeed: 620,
    pierce: 1,
    chillDuration: 2.6,
    aoeRadius: 48,
    knockback: 75,
    critMult: 1.7,
    shortDesc: 'Chilling frost melon orb',
    upgradePath: [
      { damage: 15, cooldown: 0.62, extraLabel: 'Slows 35% · 1 prc' },
      { damage: 22, cooldown: 0.56, extraLabel: 'Slows 40% · 2 prc' },
      { damage: 32, cooldown: 0.5, extraLabel: 'Slows 45% · 3 prc' },
      { damage: 46, cooldown: 0.44, extraLabel: 'Slows 50% · splash' },
    ],
  },
  {
    id: 'golden_minigun',
    name: 'Gold Minigun',
    kind: 'ranged',
    sets: ['seed', 'mechanical'],
    tags: ['Ranged', 'Rapid'],
    baseDamage: 8,
    cooldown: 0.14,
    range: 390,
    basePrice: 38,
    color: '#f5be41',
    accent: '#fff0a8',
    scalingStat: 'rangedDmg',
    scalingRatio: 0.6,
    projectileSpeed: 760,
    spread: 0.16,
    knockback: 38,
    critMult: 1.9,
    shortDesc: 'Blazing golden seed storm',
    upgradePath: [
      { damage: 8, cooldown: 0.14, extraLabel: '7.1/s' },
      { damage: 12, cooldown: 0.12, extraLabel: '8.3/s' },
      { damage: 17, cooldown: 0.105, extraLabel: '9.5/s' },
      { damage: 24, cooldown: 0.09, extraLabel: '11.1/s' },
    ],
  },

  // ---- 3 NEW UNIQUE ENGINEERING WEAPONS ----
  {
    id: 'turret_wrench',
    name: 'Turret Wrench',
    kind: 'engineering',
    sets: ['engineering', 'mechanical'],
    tags: ['Engineering', 'Summon'],
    baseDamage: 14,
    cooldown: 0.72,
    range: 380,
    basePrice: 24,
    color: '#45d9c6',
    accent: '#ffe082',
    scalingStat: 'elementalDmg',
    scalingRatio: 0.9,
    summonKind: 'turret',
    knockback: 85,
    critMult: 1.65,
    shortDesc: 'Swings wrench melee around you & deploys projectile turret',
    upgradePath: [
      { damage: 14, cooldown: 0.72, extraLabel: 'Iron Turret + Wrench Swing' },
      { damage: 21, cooldown: 0.58, extraLabel: 'Twin-Barrel Turret + Wide Swing' },
      { damage: 32, cooldown: 0.46, extraLabel: 'Plasma Turret + Heavy Swing' },
      { damage: 48, cooldown: 0.35, extraLabel: 'Golden Bastion + Shock Swing' },
    ],
  },
  {
    id: 'arc_coil',
    name: 'Arc Coil Staff',
    kind: 'engineering',
    sets: ['engineering', 'arcane'],
    tags: ['Engineering', 'Chain'],
    baseDamage: 13,
    cooldown: 0.95,
    range: 320,
    basePrice: 28,
    color: '#73e2ff',
    accent: '#c385ff',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.1,
    summonKind: 'tesla_pylon',
    chainCount: 3,
    knockback: 60,
    critMult: 1.75,
    shortDesc: 'Places a Tesla pylon chaining lightning between foes',
    upgradePath: [
      { damage: 13, cooldown: 0.95, extraLabel: '3-chain lightning' },
      { damage: 19, cooldown: 0.84, extraLabel: '4-chain lightning' },
      { damage: 28, cooldown: 0.72, extraLabel: '5-chain lightning' },
      { damage: 42, cooldown: 0.6, extraLabel: '7-chain storm' },
    ],
  },
  {
    id: 'drone_pod',
    name: 'Seed Dispenser',
    kind: 'engineering',
    sets: ['engineering', 'seed'],
    tags: ['Engineering', 'Drone'],
    baseDamage: 11,
    cooldown: 0.62,
    range: 420,
    basePrice: 26,
    color: '#ffd166',
    accent: '#45d9c6',
    scalingStat: 'rangedDmg',
    scalingRatio: 0.8,
    summonKind: 'drone',
    homing: true,
    knockback: 55,
    critMult: 1.7,
    shortDesc: 'Orbiting drone pod firing homing micro-seeds',
    upgradePath: [
      { damage: 11, cooldown: 0.62, extraLabel: '1 homing drone' },
      { damage: 16, cooldown: 0.52, extraLabel: 'Faster dual burst' },
      { damage: 23, cooldown: 0.44, extraLabel: '2 homing drones' },
      { damage: 34, cooldown: 0.36, extraLabel: '2 armored drones' },
    ],
  },

  // ---- 10 NEW UNIQUE WEAPONS (ARCANE, MECHANICAL, FIRE, SHADOW) ----
  // Arcane (2)
  {
    id: 'runic_orbiter',
    name: 'Runic Orbiter',
    kind: 'ranged',
    sets: ['arcane', 'splash'],
    tags: ['Arcane', 'Homing'],
    baseDamage: 17,
    cooldown: 0.74,
    range: 460,
    basePrice: 27,
    color: '#c385ff',
    accent: '#ffd6ff',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.15,
    projectileSpeed: 460,
    homing: true,
    knockback: 75,
    critMult: 1.85,
    shortDesc: 'Fires curving homing rune missiles',
    upgradePath: [
      { damage: 17, cooldown: 0.74, extraLabel: '1 homing rune' },
      { damage: 25, cooldown: 0.66, extraLabel: '2 homing runes' },
      { damage: 36, cooldown: 0.58, extraLabel: '2 fast runes' },
      { damage: 52, cooldown: 0.48, extraLabel: '3 homing runes' },
    ],
  },
  {
    id: 'prism_beam',
    name: 'Prism Beam',
    kind: 'ranged',
    sets: ['arcane', 'frost'],
    tags: ['Arcane', 'Beam'],
    baseDamage: 28,
    cooldown: 1.1,
    range: 540,
    basePrice: 34,
    color: '#7ef9ff',
    accent: '#e499ff',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.3,
    beamInstant: true,
    pierce: 6,
    knockback: 110,
    critMult: 2.1,
    shortDesc: 'Instant piercing crystal laser beam',
    upgradePath: [
      { damage: 28, cooldown: 1.1, extraLabel: 'Instant beam' },
      { damage: 42, cooldown: 0.96, extraLabel: 'Split prism rays' },
      { damage: 60, cooldown: 0.84, extraLabel: 'Wide split beam' },
      { damage: 88, cooldown: 0.72, extraLabel: 'Triple prism lance' },
    ],
  },
  // Mechanical (3)
  {
    id: 'sawblade_yoyo',
    name: 'Sawblade Yo-Yo',
    kind: 'ranged',
    sets: ['mechanical', 'blade'],
    tags: ['Mechanical', 'Boomerang'],
    baseDamage: 19,
    cooldown: 0.88,
    range: 360,
    basePrice: 28,
    color: '#c4cfd9',
    accent: '#ff6e7f',
    scalingStat: 'meleeDmg',
    scalingRatio: 1.1,
    projectileSpeed: 540,
    boomerang: true,
    pierce: 8,
    knockback: 120,
    critMult: 1.9,
    shortDesc: 'Spinning sawblade that boomerangs back shredding all',
    upgradePath: [
      { damage: 19, cooldown: 0.88, extraLabel: 'Returns & pierces' },
      { damage: 28, cooldown: 0.78, extraLabel: 'Wider blade' },
      { damage: 40, cooldown: 0.68, extraLabel: '2 sawblades' },
      { damage: 58, cooldown: 0.58, extraLabel: 'Mega shredder' },
    ],
  },
  {
    id: 'piston_crusher',
    name: 'Piston Crusher',
    kind: 'melee',
    sets: ['mechanical', 'heavy'],
    tags: ['Mechanical', 'Punch'],
    baseDamage: 26,
    cooldown: 0.76,
    range: 126,
    basePrice: 26,
    color: '#9aa8b8',
    accent: '#f5be41',
    scalingStat: 'meleeDmg',
    scalingRatio: 1.25,
    arcWidth: 1.15,
    shockwaveRadius: 72,
    knockback: 380,
    critMult: 1.95,
    shortDesc: 'Spring-loaded pneumatic punch with brutal knockback',
    upgradePath: [
      { damage: 26, cooldown: 0.76, extraLabel: '72px shock' },
      { damage: 38, cooldown: 0.66, extraLabel: '86px shock' },
      { damage: 54, cooldown: 0.56, extraLabel: '100px shock' },
      { damage: 78, cooldown: 0.48, extraLabel: '122px slam' },
    ],
  },
  {
    id: 'rivet_flak',
    name: 'Rivet Flak',
    kind: 'ranged',
    sets: ['mechanical', 'fire'],
    tags: ['Mechanical', 'Bounce'],
    baseDamage: 12,
    cooldown: 0.68,
    range: 390,
    basePrice: 24,
    color: '#d9a468',
    accent: '#ff8243',
    scalingStat: 'rangedDmg',
    scalingRatio: 0.85,
    projectileSpeed: 640,
    pelletCount: 2,
    spread: 0.22,
    bounces: 3,
    knockback: 95,
    critMult: 1.75,
    shortDesc: 'Heated steel rivets ricocheting wildly across walls',
    upgradePath: [
      { damage: 12, cooldown: 0.68, extraLabel: '2 rivets · 3 bnc' },
      { damage: 18, cooldown: 0.6, extraLabel: '3 rivets · 3 bnc' },
      { damage: 26, cooldown: 0.52, extraLabel: '3 rivets · 4 bnc' },
      { damage: 38, cooldown: 0.44, extraLabel: '4 rivets · 5 bnc' },
    ],
  },
  // Fire (2)
  {
    id: 'dragon_pepper',
    name: 'Dragon Pepper',
    kind: 'ranged',
    sets: ['fire', 'splash'],
    tags: ['Fire', 'Burn'],
    baseDamage: 10,
    cooldown: 0.28,
    range: 250,
    basePrice: 26,
    color: '#ff6e3a',
    accent: '#ffe066',
    scalingStat: 'elementalDmg',
    scalingRatio: 0.75,
    projectileSpeed: 400,
    pelletCount: 2,
    spread: 0.42,
    burnDuration: 3.0,
    burnDps: 8,
    isFireWeapon: true,
    knockback: 45,
    critMult: 1.5,
    shortDesc: 'Breathes wide ember cone inflicting burning DoT',
    upgradePath: [
      { damage: 10, cooldown: 0.28, extraLabel: 'Burns 8/s' },
      { damage: 14, cooldown: 0.24, extraLabel: 'Burns 13/s' },
      { damage: 20, cooldown: 0.21, extraLabel: 'Burns 20/s' },
      { damage: 28, cooldown: 0.18, extraLabel: 'Burns 30/s' },
    ],
  },
  {
    id: 'magma_ring',
    name: 'Magma Ring',
    kind: 'ranged',
    sets: ['fire', 'heavy'],
    tags: ['Fire', 'Pool'],
    baseDamage: 24,
    cooldown: 1.32,
    range: 460,
    basePrice: 32,
    color: '#ff5229',
    accent: '#ffcf56',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.25,
    aoeRadius: 88,
    burnDuration: 4.0,
    burnDps: 14,
    isFireWeapon: true,
    knockback: 180,
    critMult: 1.75,
    shortDesc: 'Lobs a lava core leaving a sizzling fire pool',
    upgradePath: [
      { damage: 24, cooldown: 1.32, extraLabel: 'Lava pool 3.2s' },
      { damage: 35, cooldown: 1.18, extraLabel: 'Bigger pool 3.8s' },
      { damage: 50, cooldown: 1.04, extraLabel: 'Scorching pool 4.5s' },
      { damage: 72, cooldown: 0.9, extraLabel: 'Volcanic pool 5.5s' },
    ],
  },
  // Shadow (3)
  {
    id: 'void_scythe',
    name: 'Void Scythe',
    kind: 'melee',
    sets: ['shadow', 'blade'],
    tags: ['Shadow', 'Echo'],
    baseDamage: 24,
    cooldown: 0.78,
    range: 138,
    basePrice: 30,
    color: '#a860ff',
    accent: '#ff6495',
    scalingStat: 'meleeDmg',
    scalingRatio: 1.25,
    arcWidth: 2.0,
    shadowEcho: true,
    knockback: 160,
    critMult: 2.1,
    shortDesc: 'Sweeping slash spawning a delayed shadow echo cut',
    upgradePath: [
      { damage: 24, cooldown: 0.78, extraLabel: 'Echo slash (65%)' },
      { damage: 35, cooldown: 0.7, extraLabel: 'Echo slash (75%)' },
      { damage: 50, cooldown: 0.62, extraLabel: 'Echo slash (85%)' },
      { damage: 72, cooldown: 0.54, extraLabel: 'Echo slash (100%)' },
    ],
  },
  {
    id: 'eclipse_dagger',
    name: 'Eclipse Dagger',
    kind: 'melee',
    sets: ['shadow', 'blade'],
    tags: ['Shadow', 'Blink'],
    baseDamage: 20,
    cooldown: 0.64,
    range: 200,
    basePrice: 28,
    color: '#7344b8',
    accent: '#ffb5e8',
    scalingStat: 'meleeDmg',
    scalingRatio: 1.15,
    arcWidth: 0.9,
    blinkStrike: true,
    knockback: 90,
    critMult: 2.4,
    shortDesc: 'Shadow-strikes distant foes with lethal high-crit cuts',
    upgradePath: [
      { damage: 20, cooldown: 0.64, extraLabel: 'Long blink-cut' },
      { damage: 30, cooldown: 0.56, extraLabel: 'Twin flash cut' },
      { damage: 43, cooldown: 0.49, extraLabel: 'Deep crit shred' },
      { damage: 62, cooldown: 0.42, extraLabel: 'Shadow execute' },
    ],
  },
  {
    id: 'soul_lantern',
    name: 'Soul Lantern',
    kind: 'ranged',
    sets: ['shadow', 'arcane'],
    tags: ['Shadow', 'Drain'],
    baseDamage: 16,
    cooldown: 0.5,
    range: 330,
    basePrice: 29,
    color: '#9c5cff',
    accent: '#7ef9c4',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.05,
    lifeDrain: true,
    knockback: 25,
    critMult: 1.65,
    shortDesc: 'Tethers dark beam to nearest foe, draining life',
    upgradePath: [
      { damage: 16, cooldown: 0.5, extraLabel: 'Drains 1 HP/hit' },
      { damage: 23, cooldown: 0.44, extraLabel: 'Drains 1.5 HP' },
      { damage: 33, cooldown: 0.38, extraLabel: '2-target drain' },
      { damage: 48, cooldown: 0.32, extraLabel: '3-target siphon' },
    ],
  },
  // ---- BLOBIT EXCLUSIVE WEAPON ----
  {
    id: 'volleyball',
    name: 'Volleyball',
    kind: 'ranged',
    sets: ['splash', 'melon'],
    tags: ['Exclusive', 'Bounce'],
    exclusiveTo: 'blobit',
    baseDamage: 22,
    cooldown: 0.62,
    range: 440,
    basePrice: 24,
    color: '#fff5f9',
    accent: '#ff7eb6',
    scalingStat: 'rangedDmg',
    scalingRatio: 1.0,
    projectileSpeed: 640,
    bounces: 1,
    knockback: 185,
    critMult: 1.75,
    shortDesc: 'Blobit exclusive! Spikes a bouncing volleyball between foes',
    upgradePath: [
      { damage: 22, cooldown: 0.62, extraLabel: '1 bounce' },
      { damage: 32, cooldown: 0.55, extraLabel: '2 bounces' },
      { damage: 46, cooldown: 0.48, extraLabel: '3 bounces' },
      { damage: 66, cooldown: 0.41, extraLabel: '4 bounces' },
    ],
  },
  // ---- TRICKSTER EXCLUSIVE WEAPON ----
  {
    id: 'deck_of_cards',
    name: 'Deck of Cards',
    kind: 'ranged',
    sets: ['mystery'],
    tags: ['Exclusive', '???', 'Confusion'],
    exclusiveTo: 'trickster',
    baseDamage: 18,
    cooldown: 0.42,
    range: 460,
    basePrice: 25,
    color: '#f8fafc',
    accent: '#e11d48',
    scalingStat: 'rangedDmg',
    scalingRatio: 0.95,
    projectileSpeed: 680,
    pelletCount: 1,
    spread: 0.14,
    pierce: 1,
    knockback: 75,
    critMult: 1.9,
    shortDesc: 'Trickster exclusive! Throws spinning suit cards (class: ???)',
    upgradePath: [
      { damage: 18, cooldown: 0.42, extraLabel: '1 card · +8% Confusion' },
      { damage: 26, cooldown: 0.37, extraLabel: '2 cards · +14% Confusion' },
      { damage: 38, cooldown: 0.32, extraLabel: '3 cards · +20% Confusion' },
      { damage: 54, cooldown: 0.27, extraLabel: '4 cards · +28% Confusion' },
    ],
  },
  // ---- FUEL TECHNICIAN EXCLUSIVE WEAPON ----
  {
    id: 'can_of_gasoline',
    name: 'Can of Gasoline',
    kind: 'melee',
    sets: ['support'],
    tags: ['Exclusive', 'Support', 'Fuel'],
    exclusiveTo: 'fuel_technician',
    isFuelPour: true,
    baseDamage: 20,
    cooldown: 0.85,
    range: 145,
    basePrice: 26,
    color: '#e11d48',
    accent: '#fbbf24',
    scalingStat: 'meleeDmg',
    scalingRatio: 1.15,
    arcWidth: 1.5,
    knockback: 165,
    critMult: 1.7,
    shortDesc: 'Alternates pouring Fueled oil stream & slamming with the gas can',
    upgradePath: [
      { damage: 20, cooldown: 0.85, extraLabel: 'Fueled 6s' },
      { damage: 29, cooldown: 0.76, extraLabel: 'Fueled 7.5s' },
      { damage: 42, cooldown: 0.68, extraLabel: 'Fueled 9s' },
      { damage: 60, cooldown: 0.6, extraLabel: 'Fueled 11s' },
    ],
  },
  // ---- FOREST BURNER EXCLUSIVE WEAPON ----
  {
    id: 'flamethrower',
    name: 'Flamethrower',
    kind: 'ranged',
    sets: ['fire', 'splash'],
    tags: ['Exclusive', 'Fire', 'AoE Burn'],
    exclusiveTo: 'forest_burner',
    isFireWeapon: true,
    baseDamage: 3,
    cooldown: 0.14,
    range: 270,
    basePrice: 28,
    color: '#ff5229',
    accent: '#fde047',
    scalingStat: 'elementalDmg',
    scalingRatio: 0.25,
    projectileSpeed: 420,
    aoeRadius: 68,
    burnDuration: 7.5,
    burnDps: 14,
    knockback: 12,
    critMult: 1.0,
    shortDesc: 'Light direct dmg — roaring AoE flames inflict 7.5s crackling burn',
    upgradePath: [
      { damage: 3, cooldown: 0.14, extraLabel: 'Burn 14/s · 7.5s' },
      { damage: 5, cooldown: 0.12, extraLabel: 'Burn 21/s · 7.5s' },
      { damage: 7, cooldown: 0.11, extraLabel: 'Burn 30/s · 7.5s' },
      { damage: 10, cooldown: 0.095, extraLabel: 'Burn 44/s · 7.5s' },
    ],
  },
  // ---- BREWSTER 4 EXCLUSIVE POTIONS ----
  {
    id: 'healing_potion',
    name: 'Healing Potion',
    kind: 'ranged',
    sets: ['support', 'melon'],
    tags: ['Exclusive', 'Potion', 'Fixed 1.5s'],
    exclusiveTo: 'brewster',
    isPotion: true,
    fixedCooldown: true,
    allyHealPct: 0.04,
    baseDamage: 16,
    cooldown: 1.5,
    range: 420,
    basePrice: 24,
    color: '#34d399',
    accent: '#fef08a',
    scalingStat: 'elementalDmg',
    scalingRatio: 0.9,
    projectileSpeed: 540,
    aoeRadius: 72,
    knockback: 80,
    critMult: 1.5,
    shortDesc: 'Fixed 1.5s CD! Heals teammates 4% HP & splashes enemies',
    upgradePath: [
      { damage: 16, cooldown: 1.5, extraLabel: '4% ally heal · 72px splash' },
      { damage: 24, cooldown: 1.5, extraLabel: '4% ally heal · 84px splash' },
      { damage: 34, cooldown: 1.5, extraLabel: '4% ally heal · 96px splash' },
      { damage: 48, cooldown: 1.5, extraLabel: '4% ally heal · 110px splash' },
    ],
  },
  {
    id: 'acid_flask',
    name: 'Acid Flask',
    kind: 'ranged',
    sets: ['support', 'splash'],
    tags: ['Exclusive', 'Potion', 'Acid'],
    exclusiveTo: 'brewster',
    isPotion: true,
    baseDamage: 18,
    cooldown: 0.95,
    range: 390,
    basePrice: 25,
    color: '#a3e635',
    accent: '#365314',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.05,
    projectileSpeed: 500,
    aoeRadius: 78,
    knockback: 60,
    critMult: 1.6,
    shortDesc: 'Acid pool melts armor; cleanses allies & grants +40% atk spd',
    upgradePath: [
      { damage: 18, cooldown: 0.95, extraLabel: 'Pool 3.0s · Cleanse & +SPD' },
      { damage: 26, cooldown: 0.85, extraLabel: 'Pool 3.6s · Cleanse & +SPD' },
      { damage: 38, cooldown: 0.76, extraLabel: 'Pool 4.2s · Cleanse & +SPD' },
      { damage: 54, cooldown: 0.66, extraLabel: 'Pool 5.0s · Cleanse & +SPD' },
    ],
  },
  {
    id: 'frost_vial',
    name: 'Frost Vial',
    kind: 'ranged',
    sets: ['support', 'frost'],
    tags: ['Exclusive', 'Potion', 'Freeze'],
    exclusiveTo: 'brewster',
    isPotion: true,
    baseDamage: 17,
    cooldown: 0.78,
    range: 420,
    basePrice: 26,
    color: '#67e8f9',
    accent: '#e0f2fe',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.0,
    projectileSpeed: 560,
    bounces: 2,
    chillDuration: 3.2,
    knockback: 95,
    critMult: 1.7,
    shortDesc: 'Bouncing chill shards; grants nearby allies a Cryo Shield',
    upgradePath: [
      { damage: 17, cooldown: 0.78, extraLabel: '2 bounces · +11 ally shield' },
      { damage: 25, cooldown: 0.7, extraLabel: '3 bounces · +14 ally shield' },
      { damage: 36, cooldown: 0.62, extraLabel: '4 bounces · +17 ally shield' },
      { damage: 52, cooldown: 0.54, extraLabel: '5 bounces · +20 ally shield' },
    ],
  },
  {
    id: 'volatile_brew',
    name: 'Volatile Brew',
    kind: 'ranged',
    sets: ['support', 'fire'],
    tags: ['Exclusive', 'Potion', 'Chaos'],
    exclusiveTo: 'brewster',
    isPotion: true,
    isFireWeapon: true,
    baseDamage: 24,
    cooldown: 1.08,
    range: 410,
    basePrice: 28,
    color: '#f97316',
    accent: '#c084fc',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.2,
    projectileSpeed: 500,
    aoeRadius: 88,
    burnDuration: 4.0,
    burnDps: 11,
    knockback: 185,
    critMult: 1.9,
    shortDesc: 'Blast/Spark/Fog; cleanses allies & grants +40% Haste',
    upgradePath: [
      { damage: 24, cooldown: 1.08, extraLabel: 'Blast/Spark/Fog · Ally Haste' },
      { damage: 34, cooldown: 0.96, extraLabel: 'Wider burst · Ally Haste' },
      { damage: 48, cooldown: 0.86, extraLabel: 'Super chain · Ally Haste' },
      { damage: 68, cooldown: 0.75, extraLabel: 'Cataclysm · Ally Haste' },
    ],
  },
  // ---- CONDUCTOR VEX: 4 SYMPHONY EXCLUSIVE SHOP WEAPONS ----
  {
    id: 'metronome_rapier',
    name: 'Metronome Rapier',
    kind: 'melee',
    sets: ['symphony', 'blade'],
    tags: ['Exclusive', 'Symphony', 'Beat'],
    exclusiveTo: 'conductor_vex',
    baseDamage: 20,
    cooldown: 0.56,
    range: 122,
    basePrice: 24,
    color: '#fbbf24',
    accent: '#fef9c3',
    scalingStat: 'meleeDmg',
    scalingRatio: 1.15,
    arcWidth: 1.65,
    knockback: 115,
    critMult: 1.85,
    shortDesc: 'Every 4th beat fires a golden crescendo wave & boosts ally speed',
    upgradePath: [
      { damage: 20, cooldown: 0.56, extraLabel: '4th-beat crescendo' },
      { damage: 29, cooldown: 0.5, extraLabel: 'Stronger wave' },
      { damage: 41, cooldown: 0.44, extraLabel: 'Wide crescendo' },
      { damage: 58, cooldown: 0.39, extraLabel: 'Grand finale slash' },
    ],
  },
  {
    id: 'bass_trombone',
    name: 'Bass Trombone',
    kind: 'ranged',
    sets: ['symphony', 'heavy'],
    tags: ['Exclusive', 'Symphony', 'Wave'],
    exclusiveTo: 'conductor_vex',
    baseDamage: 22,
    cooldown: 0.92,
    range: 360,
    basePrice: 26,
    color: '#f59e0b',
    accent: '#fde68a',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.1,
    projectileSpeed: 480,
    pierce: 4,
    aoeRadius: 56,
    knockback: 260,
    critMult: 1.6,
    shortDesc: 'Blasts wide brass sound-ring waves that pierce & shove foes back',
    upgradePath: [
      { damage: 22, cooldown: 0.92, extraLabel: 'Brass wave · 4 pierce' },
      { damage: 32, cooldown: 0.83, extraLabel: 'Louder wave · 5 pierce' },
      { damage: 45, cooldown: 0.75, extraLabel: 'Huge boom · 6 pierce' },
      { damage: 64, cooldown: 0.66, extraLabel: 'Sub-bass cannon' },
    ],
  },
  {
    id: 'tesla_violin',
    name: 'Tesla Violin',
    kind: 'ranged',
    sets: ['symphony', 'arcane'],
    tags: ['Exclusive', 'Symphony', 'Homing'],
    exclusiveTo: 'conductor_vex',
    baseDamage: 16,
    cooldown: 0.66,
    range: 430,
    basePrice: 25,
    color: '#c084fc',
    accent: '#fde047',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.0,
    projectileSpeed: 540,
    homing: true,
    chainCount: 3,
    knockback: 60,
    critMult: 1.75,
    shortDesc: 'Homing electric music notes that chain & shield nearby allies',
    upgradePath: [
      { damage: 16, cooldown: 0.66, extraLabel: 'Homing · 3 chain · Shield' },
      { damage: 23, cooldown: 0.6, extraLabel: 'Homing · 4 chain' },
      { damage: 33, cooldown: 0.53, extraLabel: 'Homing · 5 chain' },
      { damage: 47, cooldown: 0.46, extraLabel: 'Virtuoso storm' },
    ],
  },
  {
    id: 'grand_pipe_organ',
    name: 'Grand Pipe Organ',
    kind: 'ranged',
    sets: ['symphony', 'support'],
    tags: ['Exclusive', 'Symphony', 'Pillar'],
    exclusiveTo: 'conductor_vex',
    baseDamage: 30,
    cooldown: 1.25,
    range: 420,
    basePrice: 29,
    color: '#eab308',
    accent: '#ffffff',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.35,
    projectileSpeed: 420,
    aoeRadius: 92,
    knockback: 200,
    critMult: 1.9,
    shortDesc: 'Drops booming organ-chord blasts that heal nearby allies 3% HP',
    upgradePath: [
      { damage: 30, cooldown: 1.25, extraLabel: 'Chord blast · 3% heal' },
      { damage: 43, cooldown: 1.12, extraLabel: 'Wider chord' },
      { damage: 60, cooldown: 0.98, extraLabel: 'Cathedral chord' },
      { damage: 84, cooldown: 0.86, extraLabel: 'Golden symphony' },
    ],
  },
  // ---- MAGNETO-PUP: 2 GRAVITY EXCLUSIVE WEAPONS ----
  {
    id: 'coil_rail_lance',
    name: 'Coil Rail-Lance',
    kind: 'ranged',
    sets: ['gravity', 'mechanical'],
    tags: ['Exclusive', 'Gravity', 'Pierce'],
    exclusiveTo: 'magneto_pup',
    baseDamage: 26,
    cooldown: 0.86,
    range: 520,
    basePrice: 27,
    color: '#38bdf8',
    accent: '#e0f2fe',
    scalingStat: 'rangedDmg',
    scalingRatio: 1.25,
    projectileSpeed: 880,
    pierce: 5,
    knockback: 185,
    critMult: 2.0,
    shortDesc: 'Copper railgun fires crackling gauss slugs through 5 targets',
    upgradePath: [
      { damage: 26, cooldown: 0.86, extraLabel: '5 pierce · Gauss arc' },
      { damage: 38, cooldown: 0.77, extraLabel: '6 pierce · Faster slug' },
      { damage: 54, cooldown: 0.68, extraLabel: '7 pierce · Arc splash' },
      { damage: 78, cooldown: 0.58, extraLabel: 'Hyper-railbeam' },
    ],
  },
  {
    id: 'scrap_vortex_disc',
    name: 'Scrap Vortex Disc',
    kind: 'ranged',
    sets: ['gravity', 'engineering'],
    tags: ['Exclusive', 'Gravity', 'Saw'],
    exclusiveTo: 'magneto_pup',
    baseDamage: 18,
    cooldown: 0.95,
    range: 360,
    basePrice: 26,
    color: '#7dd3fc',
    accent: '#f59e0b',
    scalingStat: 'rangedDmg',
    scalingRatio: 1.0,
    projectileSpeed: 560,
    boomerang: true,
    pierce: 8,
    aoeRadius: 34,
    knockback: 140,
    critMult: 1.75,
    shortDesc: 'Magnetized returning sawblade disc that shreds crowds both ways',
    upgradePath: [
      { damage: 18, cooldown: 0.95, extraLabel: 'Returning magnet saw' },
      { damage: 26, cooldown: 0.86, extraLabel: 'Wider shred radius' },
      { damage: 37, cooldown: 0.76, extraLabel: 'Twin magnetic pull' },
      { damage: 54, cooldown: 0.65, extraLabel: 'Orbital vortex saw' },
    ],
  },
  // ---- ORIGAMI RONIN: 4 ORIGAMI EXCLUSIVE SHOP WEAPONS ----
  {
    id: 'shuriken_flock',
    name: 'Shuriken Flock',
    kind: 'ranged',
    sets: ['origami', 'seed'],
    tags: ['Exclusive', 'Origami', 'Volley'],
    exclusiveTo: 'origami_ronin',
    baseDamage: 13,
    cooldown: 0.62,
    range: 420,
    basePrice: 23,
    color: '#f8fafc',
    accent: '#fb7185',
    scalingStat: 'rangedDmg',
    scalingRatio: 0.85,
    projectileSpeed: 640,
    pelletCount: 3,
    spread: 0.24,
    bounces: 1,
    knockback: 45,
    critMult: 1.9,
    shortDesc: 'Throws 3 razor paper stars that bounce & slice in crisp arcs',
    upgradePath: [
      { damage: 13, cooldown: 0.62, extraLabel: '3 stars · 1 bounce' },
      { damage: 19, cooldown: 0.56, extraLabel: '3 stars · 2 bounces' },
      { damage: 27, cooldown: 0.5, extraLabel: '4 stars · 2 bounces' },
      { damage: 39, cooldown: 0.43, extraLabel: '5 razor stars' },
    ],
  },
  {
    id: 'paper_crane_swarm',
    name: 'Paper Crane Swarm',
    kind: 'ranged',
    sets: ['origami', 'support'],
    tags: ['Exclusive', 'Origami', 'Homing'],
    exclusiveTo: 'origami_ronin',
    baseDamage: 17,
    cooldown: 0.85,
    range: 450,
    basePrice: 26,
    color: '#fda4af',
    accent: '#fff1f2',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.05,
    projectileSpeed: 470,
    homing: true,
    pelletCount: 2,
    spread: 0.35,
    aoeRadius: 42,
    knockback: 65,
    critMult: 1.7,
    shortDesc: 'Flapping homing cranes burst into petals & heal caster slightly',
    upgradePath: [
      { damage: 17, cooldown: 0.85, extraLabel: '2 cranes · Petal burst' },
      { damage: 25, cooldown: 0.77, extraLabel: '2 cranes · Bigger heal' },
      { damage: 35, cooldown: 0.68, extraLabel: '3 cranes · Homing' },
      { damage: 50, cooldown: 0.6, extraLabel: 'Golden crane flock' },
    ],
  },
  {
    id: 'folded_katana',
    name: 'Folded Katana',
    kind: 'melee',
    sets: ['origami', 'blade'],
    tags: ['Exclusive', 'Origami', 'Mark'],
    exclusiveTo: 'origami_ronin',
    baseDamage: 24,
    cooldown: 0.6,
    range: 132,
    basePrice: 27,
    color: '#e2e8f0',
    accent: '#e11d48',
    scalingStat: 'meleeDmg',
    scalingRatio: 1.25,
    arcWidth: 2.0,
    knockback: 145,
    critMult: 2.1,
    shortDesc: 'Ink-brush slash marks foes; 3 marks trigger massive Fold Burst!',
    upgradePath: [
      { damage: 24, cooldown: 0.6, extraLabel: '3-mark Fold Burst!' },
      { damage: 35, cooldown: 0.54, extraLabel: 'Deeper crimson ink' },
      { damage: 49, cooldown: 0.47, extraLabel: 'Wider brush arc' },
      { damage: 70, cooldown: 0.41, extraLabel: 'Masterpiece cut' },
    ],
  },
  {
    id: 'kabuto_fan',
    name: 'Kabuto Fan',
    kind: 'melee',
    sets: ['origami', 'heavy'],
    tags: ['Exclusive', 'Origami', 'Gust'],
    exclusiveTo: 'origami_ronin',
    baseDamage: 19,
    cooldown: 0.88,
    range: 165,
    basePrice: 25,
    color: '#f43f5e',
    accent: '#fef08a',
    scalingStat: 'meleeDmg',
    scalingRatio: 1.0,
    arcWidth: 2.5,
    shockwaveRadius: 115,
    knockback: 310,
    critMult: 1.65,
    shortDesc: 'Massive war-fan gust slices foes & deflects nearby enemy bullets!',
    upgradePath: [
      { damage: 19, cooldown: 0.88, extraLabel: 'Deflects bullets!' },
      { damage: 28, cooldown: 0.8, extraLabel: 'Stronger gust' },
      { damage: 40, cooldown: 0.72, extraLabel: 'Tempest arc' },
      { damage: 57, cooldown: 0.63, extraLabel: 'Typhoon fan' },
    ],
  },
  // ---- CHRONO-CHEF: 2 CULINARY EXCLUSIVE WEAPONS ----
  {
    id: 'baguette_mortar',
    name: 'Baguette Mortar',
    kind: 'ranged',
    sets: ['culinary', 'splash'],
    tags: ['Exclusive', 'Culinary', 'Lob'],
    exclusiveTo: 'chrono_chef',
    baseDamage: 29,
    cooldown: 1.12,
    range: 420,
    basePrice: 26,
    color: '#d97706',
    accent: '#fef3c7',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.25,
    projectileSpeed: 460,
    aoeRadius: 86,
    knockback: 185,
    critMult: 1.75,
    shortDesc: 'Tumbling golden baguettes burst into hot buttered crumb shrapnel',
    upgradePath: [
      { damage: 29, cooldown: 1.12, extraLabel: '86px butter blast' },
      { damage: 42, cooldown: 1.02, extraLabel: '98px crumb shrapnel' },
      { damage: 58, cooldown: 0.9, extraLabel: '112px garlic boom' },
      { damage: 82, cooldown: 0.78, extraLabel: 'Artisan super-loaf' },
    ],
  },
  {
    id: 'pizza_cutter',
    name: 'Spinning Pizza Cutter',
    kind: 'ranged',
    sets: ['culinary', 'blade'],
    tags: ['Exclusive', 'Culinary', 'Bounce'],
    exclusiveTo: 'chrono_chef',
    baseDamage: 18,
    cooldown: 0.68,
    range: 390,
    basePrice: 25,
    color: '#ef4444',
    accent: '#fde047',
    scalingStat: 'meleeDmg',
    scalingRatio: 1.05,
    projectileSpeed: 620,
    bounces: 3,
    pierce: 2,
    knockback: 110,
    critMult: 1.9,
    shortDesc: 'Blazing twin roller-cutters slice & bounce between crowds',
    upgradePath: [
      { damage: 18, cooldown: 0.68, extraLabel: '3 bounces · Hot wheel' },
      { damage: 26, cooldown: 0.61, extraLabel: '4 bounces · Crisp' },
      { damage: 37, cooldown: 0.54, extraLabel: '5 bounces · Searing' },
      { damage: 53, cooldown: 0.47, extraLabel: 'Wood-fired frenzy' },
    ],
  },
  // ---- CAPTAIN BARNACLE: 4 NAUTICAL EXCLUSIVE SHOP WEAPONS ----
  {
    id: 'anchor_flail',
    name: 'Anchor Flail',
    kind: 'melee',
    sets: ['nautical', 'heavy'],
    tags: ['Exclusive', 'Nautical', 'Slam'],
    exclusiveTo: 'captain_barnacle',
    baseDamage: 28,
    cooldown: 0.94,
    range: 142,
    basePrice: 26,
    color: '#64748b',
    accent: '#2dd4bf',
    scalingStat: 'meleeDmg',
    scalingRatio: 1.35,
    arcWidth: 2.3,
    shockwaveRadius: 96,
    knockback: 310,
    critMult: 1.9,
    shortDesc: 'Chained iron anchor slams down with foaming tidal shockwaves',
    upgradePath: [
      { damage: 28, cooldown: 0.94, extraLabel: '96px foam slam' },
      { damage: 41, cooldown: 0.85, extraLabel: '110px wave slam' },
      { damage: 58, cooldown: 0.76, extraLabel: '126px kraken slam' },
      { damage: 82, cooldown: 0.66, extraLabel: 'Leviathan anchor' },
    ],
  },
  {
    id: 'broadside_cannon',
    name: 'Broadside Cannon',
    kind: 'ranged',
    sets: ['nautical', 'fire'],
    tags: ['Exclusive', 'Nautical', 'Boom'],
    exclusiveTo: 'captain_barnacle',
    isFireWeapon: true,
    baseDamage: 32,
    cooldown: 1.18,
    range: 430,
    basePrice: 28,
    color: '#334155',
    accent: '#fb923c',
    scalingStat: 'rangedDmg',
    scalingRatio: 1.3,
    projectileSpeed: 560,
    aoeRadius: 82,
    burnDuration: 3.5,
    burnDps: 9,
    knockback: 265,
    critMult: 1.85,
    shortDesc: 'Fuse-lit iron cannonballs explode into splinters & ignite foes',
    upgradePath: [
      { damage: 32, cooldown: 1.18, extraLabel: 'Blast + Burn' },
      { damage: 46, cooldown: 1.06, extraLabel: 'Heavy powder' },
      { damage: 64, cooldown: 0.94, extraLabel: 'Double splinter' },
      { damage: 90, cooldown: 0.82, extraLabel: 'Galleon broadside' },
    ],
  },
  {
    id: 'harpoon_repeater',
    name: 'Harpoon Repeater',
    kind: 'ranged',
    sets: ['nautical', 'mechanical'],
    tags: ['Exclusive', 'Nautical', 'Pierce'],
    exclusiveTo: 'captain_barnacle',
    baseDamage: 22,
    cooldown: 0.74,
    range: 470,
    basePrice: 25,
    color: '#0d9488',
    accent: '#e2e8f0',
    scalingStat: 'rangedDmg',
    scalingRatio: 1.15,
    projectileSpeed: 740,
    pierce: 3,
    knockback: 180,
    critMult: 1.95,
    shortDesc: 'Launches barbed steel harpoons with taut rope trails & bleed snap',
    upgradePath: [
      { damage: 22, cooldown: 0.74, extraLabel: '3 pierce · Rope yank' },
      { damage: 32, cooldown: 0.67, extraLabel: '4 pierce · Deep barb' },
      { damage: 45, cooldown: 0.6, extraLabel: '5 pierce · Steel cable' },
      { damage: 64, cooldown: 0.52, extraLabel: 'Moby-slayer spear' },
    ],
  },
  {
    id: 'kraken_bell',
    name: 'Kraken Tentacle Bell',
    kind: 'ranged',
    sets: ['nautical', 'splash'],
    tags: ['Exclusive', 'Nautical', 'Whirlpool'],
    exclusiveTo: 'captain_barnacle',
    baseDamage: 25,
    cooldown: 1.1,
    range: 420,
    basePrice: 29,
    color: '#0f766e',
    accent: '#c084fc',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.25,
    projectileSpeed: 480,
    aoeRadius: 88,
    chillDuration: 2.2,
    knockback: 120,
    critMult: 1.75,
    shortDesc: 'Summons writhing ink-whirlpool tentacles under enemies to slap & slow',
    upgradePath: [
      { damage: 25, cooldown: 1.1, extraLabel: 'Ink whirlpool + slow' },
      { damage: 36, cooldown: 0.99, extraLabel: 'Twin slap burst' },
      { damage: 50, cooldown: 0.88, extraLabel: 'Deep-sea maelstrom' },
      { damage: 72, cooldown: 0.76, extraLabel: 'Call of the Kraken' },
    ],
  },
  // ---- SOLARIS PRISM: 2 SOLAR EXCLUSIVE WEAPONS ----
  {
    id: 'helios_beam_lance',
    name: 'Helios Beam Lance',
    kind: 'ranged',
    sets: ['arcane', 'fire'],
    tags: ['Exclusive', 'Solar', 'Refract'],
    exclusiveTo: 'solaris_prism',
    isFireWeapon: true,
    baseDamage: 23,
    cooldown: 0.78,
    range: 510,
    basePrice: 27,
    color: '#fde047',
    accent: '#ffffff',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.2,
    projectileSpeed: 760,
    pierce: 4,
    burnDuration: 2.5,
    burnDps: 8,
    knockback: 90,
    critMult: 1.9,
    shortDesc: 'Sunbeam lance refracts through Prism Satellites into twin rainbows!',
    upgradePath: [
      { damage: 23, cooldown: 0.78, extraLabel: 'Refracts off Prisms' },
      { damage: 33, cooldown: 0.7, extraLabel: 'Hotter solar beam' },
      { damage: 47, cooldown: 0.62, extraLabel: 'Wide sun-arc' },
      { damage: 68, cooldown: 0.54, extraLabel: 'Supernova lance' },
    ],
  },
  {
    id: 'prism_chakram',
    name: 'Prism Mirror Chakram',
    kind: 'ranged',
    sets: ['arcane', 'frost'],
    tags: ['Exclusive', 'Solar', 'Bounce'],
    exclusiveTo: 'solaris_prism',
    baseDamage: 19,
    cooldown: 0.74,
    range: 430,
    basePrice: 26,
    color: '#7dd3fc',
    accent: '#f472b6',
    scalingStat: 'elementalDmg',
    scalingRatio: 1.1,
    projectileSpeed: 610,
    bounces: 4,
    chillDuration: 1.8,
    knockback: 75,
    critMult: 1.85,
    shortDesc: 'Faceted crystal ring bounces & refracts off Prisms for bonus dmg',
    upgradePath: [
      { damage: 19, cooldown: 0.74, extraLabel: '4 bounces · Refract' },
      { damage: 27, cooldown: 0.66, extraLabel: '5 bounces · Dazzle' },
      { damage: 39, cooldown: 0.58, extraLabel: '6 bounces · Rainbow' },
      { damage: 56, cooldown: 0.5, extraLabel: 'Infinite facet ring' },
    ],
  },
  // ---- BONE-DJ: 2 RAVE NECROMANCER EXCLUSIVE WEAPONS ----
  {
    id: 'vinyl_disc_launcher',
    name: 'Vinyl Disc Launcher',
    kind: 'ranged',
    sets: ['shadow', 'seed'],
    tags: ['Exclusive', 'Rave', 'Bounce'],
    exclusiveTo: 'bone_dj',
    baseDamage: 18,
    cooldown: 0.66,
    range: 430,
    basePrice: 25,
    color: '#1e1b4b',
    accent: '#e879f9',
    scalingStat: 'rangedDmg',
    scalingRatio: 1.05,
    projectileSpeed: 620,
    bounces: 2,
    pierce: 2,
    knockback: 85,
    critMult: 1.85,
    shortDesc: 'Spinning neon LP records ricochet & charge the Vinyl Hype Meter!',
    upgradePath: [
      { damage: 18, cooldown: 0.66, extraLabel: '2 bounces · +Hype' },
      { damage: 26, cooldown: 0.59, extraLabel: '3 bounces · +Hype' },
      { damage: 37, cooldown: 0.52, extraLabel: '4 bounces · Neon trail' },
      { damage: 53, cooldown: 0.45, extraLabel: 'Platinum LP storm' },
    ],
  },
  {
    id: 'mic_stand_scythe',
    name: 'Mic-Stand Scythe',
    kind: 'melee',
    sets: ['shadow', 'blade'],
    tags: ['Exclusive', 'Rave', 'Arc'],
    exclusiveTo: 'bone_dj',
    baseDamage: 24,
    cooldown: 0.68,
    range: 138,
    basePrice: 26,
    color: '#f472b6',
    accent: '#38bdf8',
    scalingStat: 'meleeDmg',
    scalingRatio: 1.2,
    arcWidth: 2.25,
    lifeDrain: true,
    knockback: 165,
    critMult: 1.95,
    shortDesc: 'Chrome boom-mic scythe sweeps bass arcs, drains life & builds Hype',
    upgradePath: [
      { damage: 24, cooldown: 0.68, extraLabel: 'Bass arc · Life drain' },
      { damage: 35, cooldown: 0.61, extraLabel: 'Loud reverb' },
      { damage: 49, cooldown: 0.54, extraLabel: 'Double bass drain' },
      { damage: 70, cooldown: 0.46, extraLabel: 'Headliner encore' },
    ],
  },
  // ---- TECTON: 2 VOLCANIC EXCLUSIVE WEAPONS ----
  {
    id: 'magma_bore_drill',
    name: 'Magma Bore Drill',
    kind: 'melee',
    sets: ['heavy', 'fire'],
    tags: ['Exclusive', 'Volcanic', 'Armor Melt'],
    exclusiveTo: 'tecton',
    isFireWeapon: true,
    baseDamage: 16,
    cooldown: 0.36,
    range: 118,
    basePrice: 26,
    color: '#b45309',
    accent: '#fb923c',
    scalingStat: 'meleeDmg',
    scalingRatio: 0.85,
    arcWidth: 1.15,
    burnDuration: 3.0,
    burnDps: 8,
    knockback: 95,
    critMult: 1.75,
    shortDesc: 'Rapid molten auger drills armor shreds, hot rock chips & burns',
    upgradePath: [
      { damage: 16, cooldown: 0.36, extraLabel: 'Rapid drill · Melt' },
      { damage: 23, cooldown: 0.32, extraLabel: 'Deeper auger' },
      { damage: 33, cooldown: 0.28, extraLabel: 'White-hot bore' },
      { damage: 47, cooldown: 0.24, extraLabel: 'Core-breaker drill' },
    ],
  },
  {
    id: 'seismic_fault_hammer',
    name: 'Seismic Fault Hammer',
    kind: 'melee',
    sets: ['heavy', 'mechanical'],
    tags: ['Exclusive', 'Volcanic', 'Fissure'],
    exclusiveTo: 'tecton',
    isFireWeapon: true,
    baseDamage: 34,
    cooldown: 1.12,
    range: 152,
    basePrice: 28,
    color: '#44403c',
    accent: '#f97316',
    scalingStat: 'meleeDmg',
    scalingRatio: 1.45,
    arcWidth: 2.35,
    shockwaveRadius: 118,
    burnDuration: 3.5,
    burnDps: 10,
    knockback: 330,
    critMult: 1.95,
    shortDesc: 'Obsidian slam sends racing earth-crack lava fissures across the floor!',
    upgradePath: [
      { damage: 34, cooldown: 1.12, extraLabel: '3 lava fissures' },
      { damage: 49, cooldown: 1.01, extraLabel: 'Longer cracks' },
      { damage: 68, cooldown: 0.9, extraLabel: 'Wider magma vents' },
      { damage: 96, cooldown: 0.78, extraLabel: 'Tectonic quake' },
    ],
  },
];

export const WEAPON_MAP: Record<WeaponId, WeaponDef> = Object.fromEntries(
  WEAPONS.map((w) => [w.id, w])
) as Record<WeaponId, WeaponDef>;

// 5 UNIQUE STRUCTURES (New shop category!)
export const STRUCTURES: StructureDef[] = [
  {
    id: 'mine_layer',
    name: 'Juice Mine Layer',
    basePrice: 30,
    tier: 2,
    color: '#ff7847',
    accent: '#ffe082',
    radius: 56,
    cooldown: 3.4,
    shortDesc: 'Deploys proximity melon mines every 3.4s',
    detailDesc: 'Stays planted in the garden and periodically drops explosive proximity mines that detonate on enemy contact.',
  },
  {
    id: 'healing_fountain',
    name: 'Healing Fountain',
    basePrice: 34,
    tier: 2,
    color: '#7ce85b',
    accent: '#d8ffd0',
    radius: 96,
    cooldown: 2.2,
    shortDesc: 'Pulses green healing aura (+scales w/ Healing Bonus)',
    detailDesc: 'Bubbling melon fountain that emits soothing healing pulses to all nearby players every 2.2 seconds.',
  },
  {
    id: 'frost_totem',
    name: 'Frost Totem',
    basePrice: 28,
    tier: 1,
    color: '#73e2ff',
    accent: '#e6faff',
    radius: 120,
    cooldown: 1.5,
    shortDesc: 'Slows & chills every enemy entering its icy ring',
    detailDesc: 'Carved ice-rind pillar projecting a pulsing chill field that slows approaching enemies by 40%.',
  },
  {
    id: 'bumper_pad',
    name: 'Bumper Pad',
    basePrice: 24,
    tier: 1,
    color: '#f5be41',
    accent: '#fff3c4',
    radius: 44,
    cooldown: 0.9,
    shortDesc: 'Launches enemies flying backwards with impact damage',
    detailDesc: 'Spring-loaded melon pad that slams invading foes away with huge knockback and bruising sting.',
  },
  {
    id: 'magnet_spire',
    name: 'Seed Magnet Spire',
    basePrice: 38,
    tier: 3,
    color: '#c385ff',
    accent: '#e8d4ff',
    radius: 260,
    cooldown: 1.2,
    shortDesc: 'Pulls seeds from huge radius & boosts bonus seed drops',
    detailDesc: 'Tall arcane copper spire sweeping nearby dropped seeds directly into your team pouch and generating bonus seeds each wave.',
  },
];

export const STRUCTURE_MAP: Record<StructureId, StructureDef> = Object.fromEntries(
  STRUCTURES.map((s) => [s.id, s])
) as Record<StructureId, StructureDef>;

// 10 EXCLUSIVE ARCHITECT-ONLY TURRET ITEMS (Only appear in Grand Architect's custom shop!)
export const ARCHITECT_ITEMS: ArchitectItemDef[] = [
  {
    id: 'arch_dual_barrel',
    name: 'Dual-Rail Barrel',
    tier: 3,
    basePrice: 44,
    maxCount: 5,
    color: '#45d9c6',
    shortDesc: '+1 Turret Multi-Shot, +3 Dmg (Max 5)',
    detailDesc: 'Bolts an extra rail onto your Mega-Turret so every volley fires an additional synchronized slug. Limited to 5 barrels maximum.',
    mods: { multiShot: 1, damage: 3 },
  },
  // 5 new common balanced Architect items (no extra projectiles!)
  {
    id: 'arch_brass_bolts',
    name: 'Brass Bolt Pack',
    tier: 1,
    basePrice: 18,
    color: '#d9a468',
    shortDesc: '+3 Turret Dmg, +12 Range',
    detailDesc: 'Tightens every mounting bracket on the Mega-Turret for cleaner, steadier shots.',
    mods: { damage: 3, range: 12 },
  },
  {
    id: 'arch_rubber_mounts',
    name: 'Rubberized Mounts',
    tier: 1,
    basePrice: 18,
    color: '#9db38e',
    shortDesc: '+8% Fire Rate, +8 Hull Shield',
    detailDesc: 'Shock-absorbing feet cut turret recoil and add modest chassis reinforcement.',
    mods: { fireRatePct: 8, hullShield: 8 },
  },
  {
    id: 'arch_sight_glass',
    name: 'Polished Sight Glass',
    tier: 1,
    basePrice: 19,
    color: '#9cf2ff',
    shortDesc: '+4% Turret Crit, +18 Range',
    detailDesc: 'Calibrated glass lens sharpens target tracking at medium range.',
    mods: { critChance: 4, range: 18 },
  },
  {
    id: 'arch_patch_kit',
    name: 'Field Patch Kit',
    tier: 1,
    basePrice: 18,
    color: '#7ce85b',
    shortDesc: '+0.6 HP/s Repair Pulse, +6 Hull Shield',
    detailDesc: 'Simple welding paste and bandages keeping the Architect topped up.',
    mods: { repairPulse: 0.6, hullShield: 6 },
  },
  {
    id: 'arch_copper_winding',
    name: 'Copper Winding',
    tier: 1,
    basePrice: 19,
    color: '#f5be41',
    shortDesc: '+6% Fire Rate, +2 Turret Dmg',
    detailDesc: 'Fresh copper coil giving the turret motor a modest efficiency bump.',
    mods: { fireRatePct: 6, damage: 2 },
  },
  {
    id: 'arch_titanium_hull',
    name: 'Titanium Hull',
    tier: 1,
    basePrice: 20,
    color: '#b7c4d1',
    shortDesc: '+18 Turret Aura Shield, +4 Damage',
    detailDesc: 'Reinforces the Mega-Turret chassis and grants your cat a regenerative protective hull barrier.',
    mods: { hullShield: 18, damage: 4 },
  },
  {
    id: 'arch_overdrive_gyro',
    name: 'Overdrive Gyro',
    tier: 2,
    basePrice: 30,
    color: '#f5be41',
    shortDesc: '+28% Fire Rate, +45 Range',
    detailDesc: 'High-RPM stabilizing gyroscope letting the Mega-Turret spin rapidly and lock onto distant pests.',
    mods: { fireRatePct: 28, range: 45 },
  },
  {
    id: 'arch_cryo_coolant',
    name: 'Cryo Coolant',
    tier: 2,
    basePrice: 28,
    color: '#73e2ff',
    shortDesc: '+1.6s Frost Slow, +20px Blast AoE',
    detailDesc: 'Pumps chilled melon coolant into turret shells so every hit slows enemies in a wider icy splash.',
    mods: { frostSlow: 1.6, aoeRadius: 20 },
  },
  {
    id: 'arch_piercing_cores',
    name: 'Piercing Cores',
    tier: 2,
    basePrice: 32,
    color: '#ff9d5c',
    shortDesc: '+2 Pierce, +8% Turret Crit',
    detailDesc: 'Tungsten seed cores punch cleanly through whole lines of garden invaders.',
    mods: { pierce: 2, critChance: 8 },
  },
  {
    id: 'arch_repair_bots',
    name: 'Repair Bots',
    tier: 2,
    basePrice: 29,
    color: '#7ce85b',
    shortDesc: '+2 HP/s Turret Repair Pulse',
    detailDesc: 'Micro-drones buzz off the Mega-Turret, constantly mending the Architect and nearby co-op allies.',
    mods: { repairPulse: 2 },
  },
  {
    id: 'arch_vampire_syphon',
    name: 'Vampire Syphon',
    tier: 3,
    basePrice: 40,
    color: '#ff5c72',
    shortDesc: '+1 HP Heal per Turret Kill, +8 Dmg',
    detailDesc: 'Links a crimson conduit from the Mega-Turret to your cat, siphoning life on every turret elimination.',
    mods: { vampireHeal: 1, damage: 8 },
  },
  {
    id: 'arch_tesla_cap',
    name: 'Tesla Coil Cap',
    tier: 3,
    basePrice: 42,
    color: '#c385ff',
    shortDesc: '+2 Chain Lightning Arcs, +18% Fire Rate',
    detailDesc: 'Mounts a crackling copper crown atop the turret so shots jump across nearby foes.',
    mods: { chainArcs: 2, fireRatePct: 18 },
  },
  {
    id: 'arch_mortar_mount',
    name: 'Mortar Attachment',
    tier: 3,
    basePrice: 46,
    color: '#ff8243',
    shortDesc: 'Unlocks Heavy Auto-Mortar, +32px AoE',
    detailDesc: 'Welds an automatic high-arc mortar battery onto the Mega-Turret that shells clusters every 2.8s.',
    mods: { unlockMortar: true, aoeRadius: 32, damage: 6 },
  },
  {
    id: 'arch_nuclear_core',
    name: 'Nuclear Seed Core',
    tier: 4,
    basePrice: 68,
    color: '#ff4f69',
    shortDesc: '+1 Turret Visual Tier, +20 Dmg, +25% Rate, +1 Shot',
    detailDesc: 'Overcharges the Mega-Turret reactor with radiant crimson-gold energy, massively boosting every subsystem!',
    mods: { bonusTier: true, damage: 20, fireRatePct: 25, multiShot: 1, critChance: 10 },
  },
];

export const ARCHITECT_ITEM_MAP: Record<ArchitectItemId, ArchitectItemDef> = Object.fromEntries(
  ARCHITECT_ITEMS.map((a) => [a.id, a])
) as Record<ArchitectItemId, ArchitectItemDef>;

export function createInitialArchitectTurret(): ArchitectTurretState {
  return {
    level: 1,
    tier: 1,
    damage: 16,
    fireRatePct: 0,
    range: 360,
    critChance: 10,
    aoeRadius: 0,
    pierce: 0,
    multiShot: 1,
    repairPulse: 0,
    chainArcs: 0,
    mortarCooldown: 0,
    frostSlow: 0,
    vampireHeal: 0,
    hullShield: 0,
    items: {},
  };
}

export function getEffectiveWeaponStats(def: WeaponDef, tier: WeaponTier, stats: PlayerStats) {
  const step = def.upgradePath[tier - 1];
  const flatBonus = stats[def.scalingStat] * def.scalingRatio;
  const curseBonusPct = Math.max(0, stats.curse) * 1.1; // Slight Curse dmg bonus on cursed weapons
  const dmg = Math.max(
    1,
    Math.round((step.damage + flatBonus) * (1 + (stats.damagePct + curseBonusPct) / 100) * GLOBAL_PLAYER_DMG_MULT)
  );
  const atkMult = Math.max(0.35, 1 + stats.attackSpeedPct / 100);
  const cooldown = def.fixedCooldown ? step.cooldown : Math.max(0.06, step.cooldown / atkMult);
  const bounces =
    (def.bounces ?? 0) +
    (def.id === 'water_balloon' || def.id === 'melon_slingshot' || def.id === 'rivet_flak' || def.id === 'volleyball'
      ? tier - 1
      : 0);
  const basePierce =
    def.id === 'seed_rifle'
      ? Math.max(0, tier - 1)
      : def.id === 'laser_cucumber'
        ? [4, 5, 7, 9][tier - 1]
        : def.id === 'frost_wand'
          ? tier
          : def.pierce ?? 0;
  const pierce = basePierce + (def.kind === 'ranged' ? stats.pierceBonus : 0);
  const pelletCount =
    def.id === 'pulp_shotgun'
      ? 4 + tier
      : def.id === 'rivet_flak'
        ? Math.min(4, 1 + Math.ceil((tier + 1) / 2))
        : def.id === 'runic_orbiter'
          ? tier >= 4 ? 3 : tier >= 2 ? 2 : 1
          : def.pelletCount ?? 1;
  const aoeMult = 1 + stats.aoeBonusPct / 100;
  const aoeRadius = def.aoeRadius ? Math.round(def.aoeRadius * (1 + (tier - 1) * 0.16) * aoeMult) : 0;
  const shockwaveRadius = def.shockwaveRadius ? Math.round(def.shockwaveRadius * (1 + (tier - 1) * 0.16) * aoeMult) : 0;
  const arcWidth = def.arcWidth ? def.arcWidth + (tier - 1) * 0.22 : 1.2;
  const chainCount = def.chainCount ? def.chainCount + tier - 1 + (tier === 4 ? 1 : 0) : 0;
  return { dmg, cooldown, bounces, pierce, pelletCount, aoeRadius, shockwaveRadius, arcWidth, chainCount, extraLabel: step.extraLabel };
}

export function getWeaponPrice(def: WeaponDef, tier: WeaponTier): number {
  const mult = tier === 1 ? 1 : tier === 2 ? 1.95 : tier === 3 ? 3.5 : 5.8;
  return Math.round(def.basePrice * mult);
}

export function getWeaponSellValue(def: WeaponDef, tier: WeaponTier): number {
  return Math.max(6, Math.round(getWeaponPrice(def, tier) * 0.5));
}

// SINGLE-RARITY ITEMS: Each item exists strictly at ONE fixed tier (I, II, or III).
// TIER IV items are EXCLUSIVELY the 10 unique scaling converter items!
export const PASSIVE_ITEMS: PassiveItemDef[] = [
  // ---- ORIGINAL 16 SINGLE-RARITY ITEMS ----
  // TIER I (6)
  { id: 'thick_rind', name: 'Thick Rind', basePrice: 18, tier: 1, color: '#6ec95b', icon: 'shield', shortDesc: '+10 Max HP*, +1 Armor', detailDesc: 'Hardens your green rind to absorb heavier bites.', statMods: { maxHp: 10, armor: 1 } },
  { id: 'catnip_tea', name: 'Catnip Tea', basePrice: 20, tier: 1, color: '#5fd494', icon: 'tea', shortDesc: '+10% Attack Speed', detailDesc: 'Warm herbal brew that speeds up every weapon swing.', statMods: { attackSpeedPct: 10 } },
  { id: 'running_paws', name: 'Running Paws', basePrice: 18, tier: 1, color: '#f29f4b', icon: 'paw', shortDesc: '+9% Move Speed, +4% Crit', detailDesc: 'Cushioned garden booties for quick dodging.', statMods: { moveSpeedPct: 9, critChance: 4 } },
  { id: 'seed_pouch', name: 'Seed Pouch', basePrice: 16, tier: 1, color: '#f5be41', icon: 'seed', shortDesc: '+12 Harvest', detailDesc: 'Extra bonus seeds & XP granted after each wave.', statMods: { harvest: 12 } },
  { id: 'golden_magnet', name: 'Seed Magnet', basePrice: 17, tier: 1, color: '#6ea8f2', icon: 'magnet', shortDesc: '+55 Pickup Range', detailDesc: 'Pulls dropped watermelon seeds from farther away.', statMods: { pickupRange: 55 } },
  { id: 'ice_cube', name: 'Melon Ice', basePrice: 20, tier: 1, color: '#73e2ff', icon: 'frost', shortDesc: '+3 Elem Dmg, +4% Crit', detailDesc: 'Chilled pulp boosts splash & frost weapons.', statMods: { elementalDmg: 3, critChance: 4 } },

  // TIER II (6)
  { id: 'sharp_claws', name: 'Sharp Claws', basePrice: 24, tier: 2, color: '#f25e6b', icon: 'claw', shortDesc: '+3 Melee, +8% Crit', detailDesc: 'Freshly filed claws add crisp bite to melee arcs.', statMods: { meleeDmg: 3, critChance: 8 } },
  { id: 'scope_seed', name: 'Scope Seed', basePrice: 24, tier: 2, color: '#7cd1f5', icon: 'zap', shortDesc: '+3 Ranged, +6% Dmg', detailDesc: 'Steady aim magnifies every seed-spitting shot.', statMods: { rangedDmg: 3, damagePct: 6 } },
  { id: 'sunlit_dew', name: 'Sunlit Dew', basePrice: 22, tier: 2, color: '#80e6a8', icon: 'dew', shortDesc: '+1.2 HP Regen, +10% Heal', detailDesc: 'Morning dew patches slowly mend your rind.', statMods: { hpRegen: 1.2, healingBonusPct: 10 } },
  { id: 'crunchy_shell', name: 'Crunchy Shell', basePrice: 26, tier: 2, color: '#c9a675', icon: 'shell', shortDesc: '+3 Armor, +8 Max HP*', detailDesc: 'Layered walnut shell shrugs off swarm hits.', statMods: { armor: 3, maxHp: 8 } },
  { id: 'lucky_clover', name: 'Lucky Clover', basePrice: 21, tier: 2, color: '#66d97a', icon: 'clover', shortDesc: '+18% Luck*, +8 Harvest', detailDesc: 'More health berries and high-tier odds (subject to -60% luck mod).', statMods: { luck: 18, harvest: 8 } },
  { id: 'blast_pulp', name: 'Blast Pulp', basePrice: 26, tier: 2, color: '#f2784b', icon: 'bomb', shortDesc: '+4 Elem, +14% AoE Size', detailDesc: 'Pressurized juice makes bombs & splashes bigger.', statMods: { elementalDmg: 4, aoeBonusPct: 14 } },

  // TIER III (4)
  { id: 'vampire_fang', name: 'Berry Fang', basePrice: 31, tier: 3, color: '#d94862', icon: 'fang', shortDesc: '+8% Life Steal, +8% Dmg', detailDesc: 'Squeeze fresh health right out of tough garden pests.', statMods: { lifeSteal: 8, damagePct: 8 } },
  { id: 'turbo_whiskers', name: 'Turbo Whiskers', basePrice: 35, tier: 3, color: '#b26ef5', icon: 'whisker', shortDesc: '+18% Atk Spd, +10% Spd', detailDesc: 'Static-charged whiskers crank up tempo sharply.', statMods: { attackSpeedPct: 18, moveSpeedPct: 10 } },
  { id: 'spiky_helmet', name: 'Spiky Helmet', basePrice: 37, tier: 3, color: '#e87e4d', icon: 'spike', shortDesc: '+18% Dmg, +2 Armor, +8 Thorns', detailDesc: 'Heavy iron spikes reward fearless brawlers.', statMods: { damagePct: 18, armor: 2, thorns: 8 } },
  { id: 'melon_crown', name: 'Melon Crown', basePrice: 40, tier: 3, color: '#f5be41', icon: 'crown', shortDesc: '+14% Dmg, +14 HP*, +10% Crit', detailDesc: 'Regal fruit circlet elevating every core combat stat.', statMods: { damagePct: 14, maxHp: 14, critChance: 10 } },

  // ---- 20 BRAND NEW SINGLE-RARITY ITEMS (TURN 4) ----
  // 6 NEW TIER I
  { id: 'feather_charm', name: 'Feather Charm', basePrice: 17, tier: 1, color: '#a8e6ff', icon: 'feather', shortDesc: '+6% Dodge, +4% Move Speed', detailDesc: 'Light garden plume helping you slip past incoming bites.', statMods: { dodge: 6, moveSpeedPct: 4 } },
  { id: 'thorn_bracer', name: 'Thorn Bracer', basePrice: 17, tier: 1, color: '#58b368', icon: 'thorn', shortDesc: '+6 Thorns, +1 Armor', detailDesc: 'Bramble cuff that pricks any pest bumping into you.', statMods: { thorns: 6, armor: 1 } },
  { id: 'sprint_boots', name: 'Sprint Boots', basePrice: 18, tier: 1, color: '#ffd166', icon: 'boot', shortDesc: '+12% Dash CD, +5% Speed', detailDesc: 'Springy soles shave precious tenths off your dash recharge.', statMods: { dashCooldownPct: 12, moveSpeedPct: 5 } },
  { id: 'herb_salve', name: 'Herb Salve', basePrice: 17, tier: 1, color: '#7ce85b', icon: 'potion', shortDesc: '+14% Healing Bonus, +0.4 Regen', detailDesc: 'Cooling mint balm boosting berries, regen, and fountains.', statMods: { healingBonusPct: 14, hpRegen: 0.4 } },
  { id: 'wicked_seed', name: 'Wicked Seed', basePrice: 16, tier: 1, color: '#b366ff', icon: 'skull', shortDesc: '+5 Curse, +8% Dmg', detailDesc: 'Whispers dark power into your shots while nudging wave tension up.', statMods: { curse: 5, damagePct: 8 } },
  { id: 'grease_can', name: 'Grease Can', basePrice: 18, tier: 1, color: '#b7c4d1', icon: 'gear', shortDesc: '+6% Atk Spd, +1 Pierce', detailDesc: 'Smooths moving barrels and spinning sawblades for clean punch-through.', statMods: { attackSpeedPct: 6, pierceBonus: 1 } },

  // 8 NEW TIER II
  { id: 'mist_cloak', name: 'Mist Cloak', basePrice: 25, tier: 2, color: '#9cf0ff', icon: 'feather', shortDesc: '+11% Dodge, +8% Dash CD, -2 Armor', detailDesc: 'Silken fog mantle built for agile low-armor duelists.', statMods: { dodge: 11, dashCooldownPct: 8, armor: -2 } },
  { id: 'briar_vest', name: 'Briar Vest', basePrice: 25, tier: 2, color: '#469e50', icon: 'thorn', shortDesc: '+14 Thorns, +2 Armor, -4% Speed', detailDesc: 'Woven iron-vine armor that turns hits into sharp payback.', statMods: { thorns: 14, armor: 2, moveSpeedPct: -4 } },
  { id: 'chrono_spring', name: 'Chrono Spring', basePrice: 24, tier: 2, color: '#f5be41', icon: 'boot', shortDesc: '+20% Dash CD, +6% Atk Spd', detailDesc: 'Coiled watchmaker gear supercharging dash rhythm.', statMods: { dashCooldownPct: 20, attackSpeedPct: 6 } },
  { id: 'nectar_flask', name: 'Nectar Flask', basePrice: 24, tier: 2, color: '#9ee86d', icon: 'potion', shortDesc: '+26% Healing Bonus, +4 Max HP*', detailDesc: 'Concentrated blossom nectar amplifying every drop of healing.', statMods: { healingBonusPct: 26, maxHp: 4 } },
  { id: 'hex_charm', name: 'Hex Charm', basePrice: 24, tier: 2, color: '#c385ff', icon: 'skull', shortDesc: '+9 Curse, +12% Crit, +10 Harvest', detailDesc: 'Dangles a pulsing purple sigil trading safety for sharp riches.', statMods: { curse: 9, critChance: 12, harvest: 10 } },
  { id: 'copper_cogs', name: 'Copper Cogs', basePrice: 26, tier: 2, color: '#d9a468', icon: 'gear', shortDesc: '+3 Elem, +10% Atk Spd, +6 Thorns', detailDesc: 'Precision brass gears humming inside turrets and mechanical rigs.', statMods: { elementalDmg: 3, attackSpeedPct: 10, thorns: 6 } },
  { id: 'pepper_oil', name: 'Pepper Oil', basePrice: 26, tier: 2, color: '#ff8243', icon: 'flame', shortDesc: '+4 Elem, +14% Dmg, -1 Armor', detailDesc: 'Blazing chili glaze fueling Fire, Splash, and Mortar blasts.', statMods: { elementalDmg: 4, damagePct: 14, armor: -1 } },
  { id: 'lunar_lens', name: 'Lunar Lens', basePrice: 25, tier: 2, color: '#e0b3ff', icon: 'moon', shortDesc: '+10% Crit, +3 Ranged, +5 Dodge', detailDesc: 'Polished moonlight glass clarifying lethal weak points.', statMods: { critChance: 10, rangedDmg: 3, dodge: 5 } },

  // 6 NEW TIER III
  { id: 'shadow_mantle', name: 'Shadow Mantle', basePrice: 36, tier: 3, color: '#a860ff', icon: 'phantom', shortDesc: '+16% Dodge, +10 Curse, +14% Speed', detailDesc: 'Woven from midnight fog — blink-fast, cursed, and nearly untouchable.', statMods: { dodge: 16, curse: 10, moveSpeedPct: 14 } },
  { id: 'razor_plate', name: 'Razor Plate', basePrice: 38, tier: 3, color: '#ff6478', icon: 'thorn', shortDesc: '+26 Thorns, +4 Armor, +10% Dmg', detailDesc: 'Barbed steel breastplate turning every bruise into devastation.', statMods: { thorns: 26, armor: 4, damagePct: 10 } },
  { id: 'quantum_coil', name: 'Quantum Coil', basePrice: 38, tier: 3, color: '#45d9c6', icon: 'wrench', shortDesc: '+28% Dash CD, +14% Atk Spd, +1 Pierce', detailDesc: 'Hyper-wound engineering coil powering both dashes and gunfire.', statMods: { dashCooldownPct: 28, attackSpeedPct: 14, pierceBonus: 1 } },
  { id: 'seraph_drop', name: 'Seraph Drop', basePrice: 36, tier: 3, color: '#8cffb3', icon: 'heart_shield', shortDesc: '+45% Healing Bonus, +2.4 Regen, +6% LS', detailDesc: 'Radiant nectar bead that turns modest healing into unkillable sustain.', statMods: { healingBonusPct: 45, hpRegen: 2.4, lifeSteal: 6 } },
  { id: 'cursed_mirror', name: 'Cursed Mirror', basePrice: 39, tier: 3, color: '#c385ff', icon: 'idol', shortDesc: '+14 Curse, +22% Dmg, +18% Crit', detailDesc: 'Cracked obsidian mirror reflecting terrifying power back at you.', statMods: { curse: 14, damagePct: 22, critChance: 18 } },
  { id: 'obsidian_anvil', name: 'Obsidian Anvil', basePrice: 40, tier: 3, color: '#b7c4d1', icon: 'gem', shortDesc: '+5 Armor, +5 Melee, +5 Ranged, -6% Spd', detailDesc: 'Massive dark anvil tempering brutal all-around weapon strikes.', statMods: { armor: 5, meleeDmg: 5, rangedDmg: 5, moveSpeedPct: -6 } },

  // ---- 10 EXCLUSIVE TIER IV SCALING CONVERTER ITEMS (5 Original + 5 New!) ----
  {
    id: 'rind_reactor',
    name: 'Rind Reactor',
    basePrice: 54,
    tier: 4,
    color: '#ff5c72',
    icon: 'reactor',
    scalingKey: 'rind_reactor',
    shortDesc: 'Scaling: +3% All Dmg per 1 Armor',
    detailDesc: 'Converts every point of Armor directly into +3% All Damage. Stack armor items to hit huge output! (-3 Max HP)',
    statMods: { maxHp: -3 },
  },
  {
    id: 'seed_vault',
    name: 'Seed Vault',
    basePrice: 50,
    tier: 4,
    color: '#ff5c72',
    icon: 'vault',
    scalingKey: 'seed_vault',
    shortDesc: 'Scaling: +15% Interest on Seeds/wave',
    detailDesc: 'At the end of every wave, earn +15% bonus interest on unspent shared Seeds (cap +150/wave). (-10 Harvest)',
    statMods: { harvest: -10 },
  },
  {
    id: 'blood_chalice',
    name: 'Blood Chalice',
    basePrice: 52,
    tier: 4,
    color: '#ff5c72',
    icon: 'chalice',
    scalingKey: 'blood_chalice',
    shortDesc: 'Scaling: Missing HP → Crit & Life Steal',
    detailDesc: 'Gain +1% Crit Chance and +0.5% Life Steal for every 2% of your Max HP currently missing. (+8 Max HP*)',
    statMods: { maxHp: 8 },
  },
  {
    id: 'overclock_juice',
    name: 'Overclock Juice',
    basePrice: 56,
    tier: 4,
    color: '#ff5c72',
    icon: 'overclock',
    scalingKey: 'overclock_juice',
    shortDesc: 'Scaling: Move Speed → Atk Spd & Ranged',
    detailDesc: 'Every +1% Move Speed grants +1% Attack Speed and +0.3 Ranged Damage!',
    statMods: { moveSpeedPct: 6 },
  },
  {
    id: 'crown_of_seeds',
    name: 'Crown of Seeds',
    basePrice: 60,
    tier: 4,
    color: '#ff5c72',
    icon: 'crown',
    scalingKey: 'crown_of_seeds',
    shortDesc: 'Scaling: Weapons Held → Dmg, Armor, Luck',
    detailDesc: 'Grants +6% All Damage, +2 Armor, and +5% Luck for every weapon currently equipped.',
    statMods: {},
  },
  // 5 BRAND NEW TIER IV SCALING CONVERTERS
  {
    id: 'phantom_core',
    name: 'Phantom Core',
    basePrice: 56,
    tier: 4,
    color: '#ff5c72',
    icon: 'phantom',
    scalingKey: 'phantom_core',
    shortDesc: 'Scaling: Dodge → Crit & Move Speed',
    detailDesc: 'Every +1% Dodge grants +0.8% Crit Chance and +0.5% Move Speed. Pure ghost agility! (+6% Dodge)',
    statMods: { dodge: 6 },
  },
  {
    id: 'briar_heart',
    name: 'Briar Heart',
    basePrice: 54,
    tier: 4,
    color: '#ff5c72',
    icon: 'thorn',
    scalingKey: 'briar_heart',
    shortDesc: 'Scaling: Thorns → Armor & Melee Dmg',
    detailDesc: 'Every 3 Thorns grants +1 Armor and +0.6 Melee Damage! Turn defense into brutal offense. (+8 Thorns)',
    statMods: { thorns: 8 },
  },
  {
    id: 'hex_idol',
    name: 'Hex Idol',
    basePrice: 58,
    tier: 4,
    color: '#ff5c72',
    icon: 'idol',
    scalingKey: 'hex_idol',
    shortDesc: 'Scaling: Curse → All Dmg & Luck',
    detailDesc: 'Every 1 Curse grants +1.4% All Damage and +0.8% Luck! Dare to stack maximum Curse. (+8 Curse)',
    statMods: { curse: 8 },
  },
  {
    id: 'blueprint_core',
    name: 'Blueprint Core',
    basePrice: 55,
    tier: 4,
    color: '#ff5c72',
    icon: 'wrench',
    scalingKey: 'blueprint_core',
    shortDesc: 'Scaling: Structures/Eng → Atk Spd & HP',
    detailDesc: 'Every deployed Structure or Engineering weapon grants +6% Attack Speed and +4 Max HP*.',
    statMods: { elementalDmg: 4 },
  },
  {
    id: 'vital_prism',
    name: 'Vital Prism',
    basePrice: 54,
    tier: 4,
    color: '#ff5c72',
    icon: 'prism',
    scalingKey: 'vital_prism',
    shortDesc: 'Scaling: Healing Bonus → Max HP & Regen',
    detailDesc: 'Every +1% Healing Bonus grants +0.4 Max HP* and +0.05 HP/s Regen! (+15% Healing)',
    statMods: { healingBonusPct: 15 },
  },
  // ---- 3 TRICKSTER-EXCLUSIVE CONFUSION ITEMS (Tier II, III, IV) ----
  {
    id: 'marked_deck',
    name: 'Marked Deck',
    basePrice: 26,
    tier: 2,
    color: '#e879f9',
    icon: 'cards',
    exclusiveTo: 'trickster',
    shortDesc: 'Trickster: +10% Confusion, +6% Crit',
    detailDesc: 'Slightly bent sleeves that baffle foes into wandering aimlessly on hit.',
    statMods: { confusion: 10, critChance: 6 },
  },
  {
    id: 'jester_mask',
    name: 'Jester Mask',
    basePrice: 38,
    tier: 3,
    color: '#c084fc',
    icon: 'mask',
    exclusiveTo: 'trickster',
    shortDesc: 'Trickster: +18% Confusion, +12% Dodge, +8% AtkSpd',
    detailDesc: 'A grinning velvet mask radiating chaos — enemies lose track of where you are.',
    statMods: { confusion: 18, dodge: 12, attackSpeedPct: 8 },
  },
  {
    id: 'wild_card_dice',
    name: 'Wild Card Dice',
    basePrice: 56,
    tier: 4,
    color: '#ff5c72',
    icon: 'dice',
    exclusiveTo: 'trickster',
    shortDesc: 'Trickster: +30% Confusion, +22% Dmg, +14% Crit',
    detailDesc: 'Loaded crimson dice guaranteed to bend reality and send crowds tumbling in wild confusion!',
    statMods: { confusion: 30, damagePct: 22, critChance: 14 },
  },
  // ---- 4 BREWSTER EXCLUSIVE POTION ITEMS (T1, T2, T3, T4) ----
  {
    id: 'corked_vial',
    name: 'Corked Vial',
    basePrice: 18,
    tier: 1,
    color: '#38ef7d',
    icon: 'vial',
    exclusiveTo: 'brewster',
    shortDesc: 'Brewster: +12% Healing Bonus, +4 Max HP',
    detailDesc: 'A neat belt of stoppered glass vials ready for rapid mid-wave mixing.',
    statMods: { healingBonusPct: 12, maxHp: 4 },
  },
  {
    id: 'alchemist_bandolier',
    name: 'Alchemist Bandolier',
    basePrice: 28,
    tier: 2,
    color: '#a3e635',
    icon: 'flask',
    exclusiveTo: 'brewster',
    shortDesc: 'Brewster: +10% AtkSpd, +14% AoE Size, +2 Elem',
    detailDesc: 'Quick-draw leather loops holding wider-splashing acid and frost flasks.',
    statMods: { attackSpeedPct: 10, aoeBonusPct: 14, elementalDmg: 2 },
  },
  {
    id: 'volatile_catalyst',
    name: 'Volatile Catalyst',
    basePrice: 40,
    tier: 3,
    color: '#fb923c',
    icon: 'brew',
    exclusiveTo: 'brewster',
    shortDesc: 'Brewster: +20% Dmg, +4 Elem, +22% Healing Bonus',
    detailDesc: 'A humming brass alembic coil that amplifies every potion splash and remedy.',
    statMods: { damagePct: 20, elementalDmg: 4, healingBonusPct: 22 },
  },
  {
    id: 'philosophers_elixir',
    name: "Philosopher's Elixir",
    basePrice: 58,
    tier: 4,
    color: '#fde047',
    icon: 'elixir',
    exclusiveTo: 'brewster',
    shortDesc: 'Brewster: +32% Dmg, +18 Max HP, +35% Heal, +12% Dodge',
    detailDesc: 'The crowning crimson-gold tonic of Brewster’s lab — unstoppable alchemy in a bottle.',
    statMods: { damagePct: 32, maxHp: 18, healingBonusPct: 35, dodge: 12 },
  },
  // ---- 5 NEW UNIQUE HEALTH-RELATED SHOP ITEMS ----
  {
    id: 'melon_bandaid',
    name: 'Melon Band-Aid',
    basePrice: 17,
    tier: 1,
    color: '#f472b6',
    icon: 'bandaid',
    shortDesc: '+8 Max HP, +0.6 HP Regen',
    detailDesc: 'Crisp pink adhesive strips that patch cracked melon rind in a pinch.',
    statMods: { maxHp: 8, hpRegen: 0.6 },
  },
  {
    id: 'vitality_tonic',
    name: 'Vitality Tonic',
    basePrice: 25,
    tier: 2,
    color: '#4ade80',
    icon: 'heart_drop',
    shortDesc: '+14 Max HP, +12% Healing Bonus',
    detailDesc: 'Fresh-pressed herbal tonic boosting total health and every healing tick.',
    statMods: { maxHp: 14, healingBonusPct: 12 },
  },
  {
    id: 'crimson_amulet',
    name: 'Crimson Amulet',
    basePrice: 27,
    tier: 2,
    color: '#fb7185',
    icon: 'amulet',
    shortDesc: '+12 Max HP, +4% Life Steal, +1 Armor',
    detailDesc: 'A ruby melon seed pendant humming with protective warmth.',
    statMods: { maxHp: 12, lifeSteal: 4, armor: 1 },
  },
  {
    id: 'heartwood_salve',
    name: 'Heartwood Salve',
    basePrice: 36,
    tier: 3,
    color: '#2dd4bf',
    icon: 'leaf_heart',
    shortDesc: '+22 Max HP, +1.8 HP Regen, +16% Heal Bonus',
    detailDesc: 'Ancient green forest balm that steadily knits deep wounds shut.',
    statMods: { maxHp: 22, hpRegen: 1.8, healingBonusPct: 16 },
  },
  {
    id: 'elixir_of_vigor',
    name: 'Elixir of Vigor',
    basePrice: 38,
    tier: 3,
    color: '#f97316',
    icon: 'heart_shield',
    shortDesc: '+28 Max HP, +2 Armor, -4% Move Speed',
    detailDesc: 'Thick hearty broth built for brawlers who want a colossal health bar.',
    statMods: { maxHp: 28, armor: 2, moveSpeedPct: -4 },
  },
  // ---- CONDUCTOR VEX: 4 EXCLUSIVE SYMPHONY ITEMS (T1-T4) ----
  {
    id: 'brass_tuning_fork',
    name: 'Brass Tuning Fork',
    basePrice: 18,
    tier: 1,
    color: '#fbbf24',
    icon: 'note',
    exclusiveTo: 'conductor_vex',
    shortDesc: 'Vex: +8% AtkSpd, +10% Healing Bonus',
    detailDesc: 'Pure pitch resonance keeps every instrument locked cleanly in tempo.',
    statMods: { attackSpeedPct: 8, healingBonusPct: 10 },
  },
  {
    id: 'velvet_sheet_folio',
    name: 'Velvet Sheet Folio',
    basePrice: 28,
    tier: 2,
    color: '#c084fc',
    icon: 'scroll',
    exclusiveTo: 'conductor_vex',
    shortDesc: 'Vex: +12% DashCD, +2 Elem, +8% Crit',
    detailDesc: 'Gold-leafed arrangements that speed up every Drop the Beat pulse.',
    statMods: { dashCooldownPct: 12, elementalDmg: 2, critChance: 8 },
  },
  {
    id: 'golden_baton',
    name: 'Golden Baton',
    basePrice: 41,
    tier: 3,
    color: '#fde047',
    icon: 'baton',
    exclusiveTo: 'conductor_vex',
    shortDesc: 'Vex: +20% Dmg, +14% AtkSpd, +18% Heal',
    detailDesc: 'A balanced heirloom conductor wand shimmering with electric harmonics.',
    statMods: { damagePct: 20, attackSpeedPct: 14, healingBonusPct: 18 },
  },
  {
    id: 'symphony_crown',
    name: 'Grand Encore Crown',
    basePrice: 58,
    tier: 4,
    color: '#f59e0b',
    icon: 'crown',
    exclusiveTo: 'conductor_vex',
    shortDesc: 'Vex: +32% Dmg, +22% AtkSpd, +25% Heal, +4 Elem',
    detailDesc: 'The roaring ovation of a thousand arenas forged into golden laurel.',
    statMods: { damagePct: 32, attackSpeedPct: 22, healingBonusPct: 25, elementalDmg: 4 },
  },
  // ---- ORIGAMI RONIN: 4 EXCLUSIVE ORIGAMI ITEMS (T1-T4) ----
  {
    id: 'crane_charm',
    name: 'Paper Crane Charm',
    basePrice: 18,
    tier: 1,
    color: '#fda4af',
    icon: 'crane',
    exclusiveTo: 'origami_ronin',
    shortDesc: 'Ronin: +6% Dodge, +6% Move Speed',
    detailDesc: 'A feather-light folded charm that catches wind around every sidestep.',
    statMods: { dodge: 6, moveSpeedPct: 6 },
  },
  {
    id: 'razored_crease',
    name: 'Razored Crease',
    basePrice: 28,
    tier: 2,
    color: '#fb7185',
    icon: 'blade',
    exclusiveTo: 'origami_ronin',
    shortDesc: 'Ronin: +10% Crit, +3 Melee, +2 Ranged',
    detailDesc: 'Pressed thrice under river stone until the very paper edge gleams.',
    statMods: { critChance: 10, meleeDmg: 3, rangedDmg: 2 },
  },
  {
    id: 'ink_scroll',
    name: 'Crimson Ink Scroll',
    basePrice: 40,
    tier: 3,
    color: '#e11d48',
    icon: 'scroll',
    exclusiveTo: 'origami_ronin',
    shortDesc: 'Ronin: +22% Dmg, +10% Dodge, +16% DashCD',
    detailDesc: 'Brushstrokes leap off the parchment, sharpening Thousand Fold dashes.',
    statMods: { damagePct: 22, dodge: 10, dashCooldownPct: 16 },
  },
  {
    id: 'golden_foil',
    name: 'Gilded Origami Foil',
    basePrice: 57,
    tier: 4,
    color: '#fde047',
    icon: 'foil',
    exclusiveTo: 'origami_ronin',
    shortDesc: 'Ronin: +34% Dmg, +18% Crit, +12% Dodge, +5 Melee',
    detailDesc: 'Unbreakable sunlit leaf-paper folded by the mythical thousand-fold smith.',
    statMods: { damagePct: 34, critChance: 18, dodge: 12, meleeDmg: 5 },
  },
  // ---- CAPTAIN BARNACLE: 4 EXCLUSIVE NAUTICAL ITEMS (T1-T4) ----
  {
    id: 'barnacle_plate',
    name: 'Barnacle Plate',
    basePrice: 18,
    tier: 1,
    color: '#2dd4bf',
    icon: 'shell',
    exclusiveTo: 'captain_barnacle',
    shortDesc: 'Captain: +2 Armor, +8 Max HP',
    detailDesc: 'Thick salt-hardened hull plating encrusted with iron-tough sea shells.',
    statMods: { armor: 2, maxHp: 8 },
  },
  {
    id: 'brass_compass',
    name: 'Brass Storm Compass',
    basePrice: 28,
    tier: 2,
    color: '#f59e0b',
    icon: 'compass',
    exclusiveTo: 'captain_barnacle',
    shortDesc: 'Captain: +12% Move Speed, +16% KB, +12% DashCD',
    detailDesc: 'Always points straight toward plunder, bosses, and the high tide.',
    statMods: { moveSpeedPct: 12, knockbackPct: 16, dashCooldownPct: 12 },
  },
  {
    id: 'kraken_ink',
    name: 'Bottle of Kraken Ink',
    basePrice: 41,
    tier: 3,
    color: '#a855f7',
    icon: 'ink',
    exclusiveTo: 'captain_barnacle',
    shortDesc: 'Captain: +20% Dmg, +18% AoE, +3 Elem',
    detailDesc: 'Pitch-black abyssal pigment that supercharges whirlpools & cannon smoke.',
    statMods: { damagePct: 20, aoeBonusPct: 18, elementalDmg: 3 },
  },
  {
    id: 'siren_pearl',
    name: 'Siren Pearl Relic',
    basePrice: 59,
    tier: 4,
    color: '#5eead4',
    icon: 'pearl',
    exclusiveTo: 'captain_barnacle',
    shortDesc: 'Captain: +32% Dmg, +5 Armor, +20 HP, +20% Heal',
    detailDesc: 'A luminous abyssal jewel humming with the unstoppable roar of the sea.',
    statMods: { damagePct: 32, armor: 5, maxHp: 20, healingBonusPct: 20 },
  },
];

// 10 CARNIVAL FUN SHOP ABILITIES (VS Mode winners only, 1 round duration, replaces Dash key!)
export const FUN_ABILITIES: FunAbilityDef[] = [
  // Tier II (Common — 5)
  { id: 'confetti_blink', name: 'Confetti Blink', tier: 2, cooldown: 3.0, color: '#f5be41', icon: 'confetti', shortDesc: 'Blink forward & pop stun confetti', detailDesc: 'Teleports short range and blasts nearby foes with brief dazzle stun.' },
  { id: 'pie_toss', name: 'Cream Pie Toss', tier: 2, cooldown: 2.8, color: '#f8fafc', icon: 'pie', shortDesc: 'Throws giant slowing cream pie', detailDesc: 'Launches a heavy pie splat that deals damage, slows, and knocks foes back.' },
  { id: 'bouncy_balloon', name: 'Bouncy Balloon', tier: 2, cooldown: 4.5, color: '#ff7eb6', icon: 'balloon', shortDesc: 'Shield bubble + knockback burst', detailDesc: 'Grants temporary Shield HP and pops a shock ring pushing foes away.' },
  { id: 'banana_peel', name: 'Banana Peel', tier: 2, cooldown: 2.6, color: '#fde047', icon: 'banana', shortDesc: 'Drops slippery stun peel trap', detailDesc: 'Leaves a slick peel trap that damages and spins out any opponent who steps on it.' },
  { id: 'sparkler_spin', name: 'Sparkler Spin', tier: 2, cooldown: 3.2, color: '#fb923c', icon: 'sparkler', shortDesc: 'Fast burn spin around you', detailDesc: 'Whirls carnival sparks dealing AoE fire damage & burn around your cat.' },
  // Tier III (Rare — 3)
  { id: 'springboard_slam', name: 'Springboard Slam', tier: 3, cooldown: 4.0, color: '#45d9c6', icon: 'spring', shortDesc: 'Big leap + landing shockwave', detailDesc: 'Springs rapidly toward your aim and slams down with a heavy stun shockwave.' },
  { id: 'trick_mirror_clone', name: 'Mirror Clone', tier: 3, cooldown: 5.5, color: '#c084fc', icon: 'mirror', shortDesc: 'Spawns 2 decoy clones for 4s', detailDesc: 'Creates two sprinting mirror clones that confuse and distract opponent weapons.' },
  { id: 'firework_volley', name: 'Firework Volley', tier: 3, cooldown: 4.2, color: '#38bdf8', icon: 'rocket', shortDesc: '3 homing bottle rockets', detailDesc: 'Fires 3 bright whistling fireworks that curve straight at your nearest opponent.' },
  // Tier IV (Ultra-Rare — 2)
  { id: 'cannonball_meteor', name: 'Cannonball Meteor', tier: 4, cooldown: 6.5, color: '#ff4d6d', icon: 'meteor', shortDesc: 'Invuln launch + huge meteor blast', detailDesc: 'Blasts upward briefly invulnerable then crashes down causing massive AoE detonation!' },
  { id: 'big_top_timestop', name: 'Big Top Time-Stop', tier: 4, cooldown: 8.0, color: '#ffd166', icon: 'clock', shortDesc: 'Freeze foes 2.2s + turbo surge', detailDesc: 'Stops all rival players briefly while surging your speed & attack speed!' },
];

export const FUN_ABILITY_MAP: Record<FunAbilityId, FunAbilityDef> = Object.fromEntries(
  FUN_ABILITIES.map((a) => [a.id, a])
) as Record<FunAbilityId, FunAbilityDef>;

export const TIER_4_SCALING_ITEMS = PASSIVE_ITEMS.filter((it) => it.tier === 4);
export const REGULAR_ITEMS = PASSIVE_ITEMS.filter((it) => it.tier < 4);

export const ITEM_MAP: Record<string, PassiveItemDef> = Object.fromEntries(
  PASSIVE_ITEMS.map((item) => [item.id, item])
);

export const STAT_UPGRADE_POOL: Array<{
  stat: StatKey;
  label: string;
  amounts: [number, number, number, number];
  suffix: string;
  accentColor: string;
}> = [
  { stat: 'maxHp', label: 'Max HP', amounts: [5, 8, 12, 18], suffix: '', accentColor: '#ff7d8d' },
  { stat: 'damagePct', label: 'Damage', amounts: [5, 9, 14, 20], suffix: '%', accentColor: '#f2784b' },
  { stat: 'attackSpeedPct', label: 'Attack Speed', amounts: [6, 10, 15, 22], suffix: '%', accentColor: '#f5be41' },
  { stat: 'moveSpeedPct', label: 'Move Speed', amounts: [5, 8, 12, 16], suffix: '%', accentColor: '#66d9b8' },
  { stat: 'critChance', label: 'Crit Chance', amounts: [4, 7, 11, 16], suffix: '%', accentColor: '#ffd166' },
  { stat: 'armor', label: 'Armor', amounts: [1, 2, 3, 4], suffix: '', accentColor: '#8fb5d9' },
  { stat: 'hpRegen', label: 'HP Regen', amounts: [0.8, 1.4, 2.2, 3.2], suffix: '/s', accentColor: '#6ee755' },
  { stat: 'meleeDmg', label: 'Melee Dmg', amounts: [2, 3, 5, 7], suffix: '', accentColor: '#9ee86d' },
  { stat: 'rangedDmg', label: 'Ranged Dmg', amounts: [2, 3, 4, 6], suffix: '', accentColor: '#7ac7f5' },
  { stat: 'elementalDmg', label: 'Elemental', amounts: [2, 3, 5, 7], suffix: '', accentColor: '#66d4ff' },
  { stat: 'harvest', label: 'Harvest', amounts: [6, 11, 17, 25], suffix: '', accentColor: '#f0c45d' },
  { stat: 'luck', label: 'Luck', amounts: [5, 9, 14, 20], suffix: '%', accentColor: '#c38ef5' },
  // 5 new stats in Level-Up pool!
  { stat: 'dodge', label: 'Dodge', amounts: [4, 7, 10, 14], suffix: '%', accentColor: '#a8e6ff' },
  { stat: 'thorns', label: 'Thorns', amounts: [4, 8, 13, 20], suffix: '', accentColor: '#58c96b' },
  { stat: 'dashCooldownPct', label: 'Dash CD', amounts: [6, 10, 15, 22], suffix: '%', accentColor: '#ffd166' },
  { stat: 'healingBonusPct', label: 'Healing Bonus', amounts: [8, 14, 22, 32], suffix: '%', accentColor: '#8cffb3' },
  { stat: 'curse', label: 'Curse', amounts: [4, 7, 11, 16], suffix: '', accentColor: '#c385ff' },
];

// Grand Architect EXCLUSIVE Turret-Only Level-Up Pool!
export const ARCHITECT_UPGRADE_POOL: Array<{
  stat: ArchitectStatKey;
  label: string;
  amounts: [number, number, number, number];
  suffix: string;
  accentColor: string;
}> = [
  { stat: 'damage', label: 'Turret Dmg', amounts: [4, 7, 11, 16], suffix: '', accentColor: '#ff8243' },
  { stat: 'fireRatePct', label: 'Turret Rate', amounts: [10, 16, 24, 34], suffix: '%', accentColor: '#f5be41' },
  { stat: 'range', label: 'Turret Range', amounts: [25, 40, 60, 85], suffix: 'px', accentColor: '#45d9c6' },
  { stat: 'critChance', label: 'Turret Crit', amounts: [5, 9, 14, 20], suffix: '%', accentColor: '#ffd166' },
  { stat: 'aoeRadius', label: 'Blast AoE', amounts: [12, 20, 30, 42], suffix: 'px', accentColor: '#ff6478' },
  { stat: 'pierce', label: 'Turret Pierce', amounts: [1, 1, 2, 2], suffix: '', accentColor: '#73e2ff' },
  { stat: 'repairPulse', label: 'Repair Aura', amounts: [0.8, 1.4, 2.2, 3.2], suffix: '/s', accentColor: '#7ce85b' },
  { stat: 'multiShot', label: 'Turret Barrels', amounts: [1, 1, 1, 2], suffix: '', accentColor: '#c385ff' },
];

export interface DynamicStatContext {
  wave: number;
  teamLevel: number;
  weapons: Array<{ id: WeaponId }>;
  structuresCount: number;
  tempWaveMeleeBonus: number;
  vampireHpGained: number;
  hpRatio: number;
  waveProgressionMult?: number;
  maxOutScaling?: boolean;
}

export function computePlayerStats(
  characterId: CharacterId,
  levelUpBonus: Partial<PlayerStats>,
  itemCounts: Record<string, number>,
  ctx?: DynamicStatContext
): PlayerStats {
  const result: PlayerStats = { ...BASE_STATS };
  let rawHpMods = 0;
  let rawLuckMods = 0;

  const add = (mods: Partial<PlayerStats>, mult = 1) => {
    for (const [k, v] of Object.entries(mods)) {
      const key = k as StatKey;
      if (typeof v !== 'number') continue;
      if (key === 'maxHp') {
        rawHpMods += v * mult;
      } else if (key === 'luck') {
        rawLuckMods += v * mult;
      } else {
        result[key] += v * mult;
      }
    }
  };

  const char = CHARACTER_MAP[characterId];
  if (char) add(char.statMods, 1);
  add(levelUpBonus, 1);
  for (const [id, count] of Object.entries(itemCounts)) {
    const item = ITEM_MAP[id];
    if (item && count > 0) add(item.statMods, count);
  }

  // Apply 11-Set Weapon Synergy Bonuses
  const weapons = ctx?.weapons ?? [];
  const activeSets = computeActiveWeaponSets(weapons);
  for (const setBonus of activeSets) {
    add(setBonus.mods, 1);
  }

  const wave = ctx?.wave ?? 1;
  const teamLevel = ctx?.teamLevel ?? 1;
  const weaponsHeld = weapons.length;
  const structuresCount = ctx?.structuresCount ?? 0;
  const engWeaponsCount = weapons.filter((w) => WEAPON_MAP[w.id]?.kind === 'engineering').length;

  // Apply ALL 10 Exclusive Tier IV Scaling Converter Items
  const reactorCount = itemCounts['rind_reactor'] ?? 0;
  if (reactorCount > 0 && result.armor > 0) {
    result.damagePct += Math.round(result.armor * 3 * reactorCount);
  }
  const chaliceCount = itemCounts['blood_chalice'] ?? 0;
  if (chaliceCount > 0 && ctx) {
    const missingPct = Math.max(0, Math.min(100, (1 - ctx.hpRatio) * 100));
    result.critChance += Math.round((missingPct / 2) * chaliceCount);
    result.lifeSteal += Math.round((missingPct / 4) * chaliceCount);
  }
  const overclockCount = itemCounts['overclock_juice'] ?? 0;
  if (overclockCount > 0 && result.moveSpeedPct > 0) {
    result.attackSpeedPct += Math.round(result.moveSpeedPct * overclockCount);
    result.rangedDmg += Math.round(result.moveSpeedPct * 0.3 * overclockCount);
  }
  const crownCount = itemCounts['crown_of_seeds'] ?? 0;
  if (crownCount > 0) {
    result.damagePct += weaponsHeld * 6 * crownCount;
    result.armor += weaponsHeld * 2 * crownCount;
    rawLuckMods += weaponsHeld * 5 * crownCount;
  }
  // New 5 T4 converters
  const phantomCount = itemCounts['phantom_core'] ?? 0;
  if (phantomCount > 0 && result.dodge > 0) {
    result.critChance += Math.round(result.dodge * 0.8 * phantomCount);
    result.moveSpeedPct += Math.round(result.dodge * 0.5 * phantomCount);
  }
  const briarCount = itemCounts['briar_heart'] ?? 0;
  if (briarCount > 0 && result.thorns > 0) {
    result.armor += Math.floor(result.thorns / 3) * briarCount;
    result.meleeDmg += Math.round(result.thorns * 0.2 * briarCount);
  }
  const hexIdolCount = itemCounts['hex_idol'] ?? 0;
  if (hexIdolCount > 0 && result.curse > 0) {
    result.damagePct += Math.round(result.curse * 1.4 * hexIdolCount);
    rawLuckMods += Math.round(result.curse * 0.8 * hexIdolCount);
  }
  const bpCount = itemCounts['blueprint_core'] ?? 0;
  if (bpCount > 0) {
    const units = structuresCount + engWeaponsCount;
    result.attackSpeedPct += units * 6 * bpCount;
    rawHpMods += units * 4 * bpCount;
  }
  const vitalCount = itemCounts['vital_prism'] ?? 0;
  if (vitalCount > 0 && result.healingBonusPct > 0) {
    rawHpMods += result.healingBonusPct * 0.4 * vitalCount;
    result.hpRegen += Number((result.healingBonusPct * 0.05 * vitalCount).toFixed(1));
  }

  const effWave = ctx?.maxOutScaling
    ? 20
    : Math.min(20, 1 + Math.max(0, wave - 1) * (ctx?.waveProgressionMult ?? 1));

  // Character-specific scaling mechanics
  if (characterId === 'rind_knight') {
    result.meleeDmg += Math.round(Math.max(0, result.armor) * 2);
  } else if (characterId === 'seed_sprinter' && result.moveSpeedPct > 0) {
    result.attackSpeedPct += result.moveSpeedPct;
  } else if (characterId === 'vine_brawler') {
    result.meleeDmg += ctx?.tempWaveMeleeBonus ?? 0;
  } else if (characterId === 'boss_hunter') {
    result.bossDmgPct += Math.round(Math.max(0, effWave - 1) * 10);
  } else if (characterId === 'ghost_melon' && ctx) {
    result.damagePct += Math.round(Math.max(0, Math.min(1, 1 - ctx.hpRatio)) * 80);
  } else if (characterId === 'vampire_melon') {
    rawHpMods += ctx?.vampireHpGained ?? 0;
    result.hpRegen = 0;
  } else if (characterId === 'glass_cannon') {
    result.damagePct += Math.max(0, teamLevel - 1) * 5;
  } else if (characterId === 'hoarder_cat') {
    result.damagePct += weaponsHeld * 4;
  } else if (characterId === 'slipstream_cat' && result.moveSpeedPct > 0) {
    result.dodge += Math.floor(result.moveSpeedPct / 3);
  } else if (characterId === 'hex_cat' && result.curse > 0) {
    result.damagePct += Math.round(result.curse * 1.5);
  } else if (characterId === 'cosmic_melon') {
    const scale = 1 + Math.max(0, effWave - 1) * 0.02;
    if (result.damagePct > 0) result.damagePct = Math.round(result.damagePct * scale);
    if (result.attackSpeedPct > 0) result.attackSpeedPct = Math.round(result.attackSpeedPct * scale);
    if (result.meleeDmg > 0) result.meleeDmg = Math.round(result.meleeDmg * scale);
    if (result.rangedDmg > 0) result.rangedDmg = Math.round(result.rangedDmg * scale);
    if (result.elementalDmg > 0) result.elementalDmg = Math.round(result.elementalDmg * scale);
    result.damagePct += Math.round(Math.max(0, effWave - 1) * 2);
  }

  // Apply global HP modification reduction (-25% on positive HP mods)
  const scaledHpMods = rawHpMods > 0 ? rawHpMods * HP_MOD_SCALE : rawHpMods;
  result.maxHp = Math.max(8, Math.round(BASE_STARTING_HP + scaledHpMods));
  if (char?.hpCap !== undefined) result.maxHp = Math.min(char.hpCap, result.maxHp);

  // Iron Bramble scales Thorns off final Max HP
  if (characterId === 'iron_bramble') {
    result.thorns += Math.floor(result.maxHp / 2);
  }

  // Trickster's ??? class fuels Confusion directly (more ??? weapons = higher chance!)
  const mysteryCount = weapons.filter((w) => WEAPON_MAP[w.id]?.sets.includes('mystery')).length;
  if (characterId === 'trickster') {
    result.confusion += mysteryCount * 8;
  } else {
    result.confusion = 0; // Confusion is exclusive to Trickster
  }

  // Apply global Luck modification reduction (-60% on positive Luck mods)
  result.luck = Math.round(rawLuckMods > 0 ? rawLuckMods * LUCK_MOD_SCALE : rawLuckMods);

  result.hpRegen = char?.disableRegen ? 0 : Math.max(0, Number(result.hpRegen.toFixed(1)));
  result.critChance = Math.max(0, Math.min(95, Math.round(result.critChance)));
  const maxSpd = characterId === 'hypersonic' ? 560 : 140;
  const minSpd = characterId === 'gym_bro_cat' ? -78 : -35;
  result.moveSpeedPct = Math.max(minSpd, Math.min(maxSpd, Math.round(result.moveSpeedPct)));
  result.attackSpeedPct = Math.max(-45, Math.round(result.attackSpeedPct));
  result.pickupRange = Math.max(55, Math.round(result.pickupRange));
  result.lifeSteal = Math.max(0, Math.min(60, Math.round(result.lifeSteal)));
  result.armor = Math.round(result.armor);
  result.dodge = Math.max(0, Math.min(40, Math.round(result.dodge)));
  result.thorns = Math.max(0, Math.round(result.thorns));
  result.dashCooldownPct = Math.max(-35, Math.min(95, Math.round(result.dashCooldownPct)));
  result.healingBonusPct = Math.max(-50, Math.round(result.healingBonusPct));
  result.curse = Math.max(0, Math.round(result.curse));
  result.confusion = Math.max(0, Math.min(85, Math.round(result.confusion)));
  return result;
}

export function getWaveDuration(wave: number, mult = 1): number {
  let base = 22;
  if (wave <= 2) base = 22;
  else if (wave <= 5) base = 25 + (wave - 3) * 2;
  else if (wave <= 9) base = 30 + (wave - 6) * 2;
  else if (wave === 10) base = 120; // Boss wave timer doubled
  else if (wave <= 14) base = 34 + (wave - 11) * 2;
  else if (wave <= 19) base = 40 + (wave - 15) * 2;
  else if (wave === 20) base = 170; // Final boss wave timer doubled
  else base = 50;
  return Math.max(14, Math.round(base * mult));
}

export function getXpForLevel(level: number, playerCount: number): number {
  const coopScale = 1 + (playerCount - 1) * 0.25;
  return Math.round((18 + (level - 1) * 12 + Math.pow(level - 1, 1.52) * 4.8) * coopScale);
}
