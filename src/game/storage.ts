import { CHARACTER_MAP, STARTER_CHARACTERS, WEAPON_MAP } from './data';
import {
  CharacterId,
  DangerLevel,
  SaveData,
  SaveSlotIndex,
  SaveSlotSummary,
  UnlockEvent,
  WeaponId,
  WinBadgeId,
} from './types';

export const WIN_BADGE_META: Record<
  WinBadgeId,
  { priority: number; label: string; bg: string; border: string; text: string }
> = {
  d0: { priority: 1, label: 'D0', bg: 'linear-gradient(145deg, #d7f5bc 0%, #8ed168 100%)', border: '#549334', text: '#1d4010' },
  d1: { priority: 2, label: 'D1', bg: 'linear-gradient(145deg, #fce2a6 0%, #e09a43 100%)', border: '#9c5f18', text: '#4a2906' },
  d2: { priority: 3, label: 'D2', bg: 'linear-gradient(145deg, #e5c6b3 0%, #b56546 100%)', border: '#74361f', text: '#3d190c' },
  d3: { priority: 4, label: 'D3', bg: 'linear-gradient(145deg, #fef0a8 0%, #f0b429 100%)', border: '#a36f06', text: '#4a3002' },
  d4: { priority: 5, label: 'D4', bg: 'linear-gradient(145deg, #c2f0fc 0%, #38a8d8 100%)', border: '#146287', text: '#093449' },
  d5: { priority: 6, label: 'D5', bg: 'linear-gradient(145deg, #d9bbfa 0%, #6b38b5 100%)', border: '#3e1a73', text: '#ffffff' },
  blob_madness: { priority: 7, label: 'BLOB', bg: 'linear-gradient(145deg, #ffd1ea 0%, #f059a1 100%)', border: '#a62666', text: '#ffffff' },
  mirror_arena: { priority: 8, label: 'MIRR', bg: 'linear-gradient(145deg, #d7e3ff 0%, #5a7de8 100%)', border: '#2e499e', text: '#ffffff' },
  junkyard: { priority: 9, label: 'JUNK', bg: 'linear-gradient(145deg, #f7d9b5 0%, #c77b36 100%)', border: '#7a4515', text: '#ffffff' },
  gym: { priority: 10, label: 'GYM', bg: 'linear-gradient(145deg, #ffd6c9 0%, #d94336 100%)', border: '#8c1e15', text: '#ffffff' },
  boss_rush: { priority: 11, label: 'RUSH', bg: 'linear-gradient(145deg, #ffe98a 0%, #d9264a 100%)', border: '#8c0d29', text: '#ffffff' },
};

const VALID_WIN_BADGES = new Set<string>(Object.keys(WIN_BADGE_META));

export function recordWinBadgeForPlayers(save: SaveData, charIds: CharacterId[], badge: WinBadgeId) {
  const newPrio = WIN_BADGE_META[badge].priority;
  const unique = Array.from(new Set(charIds));
  for (const cid of unique) {
    const prev = save.bestWinBadgeByChar[cid];
    if (!prev || WIN_BADGE_META[prev].priority <= newPrio) {
      save.bestWinBadgeByChar[cid] = badge;
    }
  }
}

// Fresh v4 multi-slot container — all 3 save slots start completely fresh with the 6 starter cats.
const STORAGE_KEY = 'melon_cat_arena_saves_v4';

interface SaveStoreV4 {
  activeSlot: SaveSlotIndex;
  slots: [SaveData, SaveData, SaveData];
}

export function createFreshSave(): SaveData {
  return {
    unlockedCharacters: [...STARTER_CHARACTERS],
    maxDangerUnlocked: 0,
    bestWaves: {},
    bestDangerByChar: {},
    bestWinBadgeByChar: {},
    totalKills: 0,
    totalSeeds: 0,
    totalWins: 0,
    totalDamageTaken: 0,
    totalBossesDefeated: 0,
    totalHealed: 0,
    tierFourMerges: 0,
    meleeOnlyBestWave: 0,
    frostKills: 0,
    bestLevel: 1,
    maxTier2Weapons: 0,
    survivedLowHpWave: false,
    highSpeedReached: false,
    tier4ItemsBought: 0,
    engineeringKills: 0,
    structuresBought: 0,
    dodgesTriggered: 0,
    thornsDamageDealt: 0,
    totalDashes: 0,
    cursedWaveReached: 0,
    architectBestWave: 0,
    blobMadnessCleared: false,
    mirrorArenaCleared: false,
    junkyardCleared: false,
    gymCleared: false,
    bossRushCleared: false,
    maxSpeedPctReached: 0,
    vsCompletions: 0,
    totalBurnTicks: 0,
    totalBurnsApplied: 0,
    burningKills: 0,
    savedRun: null,
    musicMuted: false,
    sfxMuted: false,
    muted: false,
    lastPlayerCount: 1,
    lastDanger: 0,
    lastSlotCharacters: ['melon_cat', 'brawler_melon', 'ranger_melon', 'tank_melon'],
    lastSlotWeapons: ['seed_rifle', 'rind_slicer', 'melon_slingshot', 'watermelon_hammer'],
  };
}

export const DEFAULT_SAVE: SaveData = createFreshSave();

function sanitizeChar(id: unknown, unlocked: CharacterId[]): CharacterId {
  if (typeof id === 'string' && id in CHARACTER_MAP && unlocked.includes(id as CharacterId)) {
    return id as CharacterId;
  }
  return 'melon_cat';
}

function sanitizeWeapon(id: unknown): WeaponId | null {
  if (id === null) return null;
  if (typeof id === 'string' && id in WEAPON_MAP) return id as WeaponId;
  return 'seed_rifle';
}

function sanitizeSaveData(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') return createFreshSave();
  const parsed = raw as Partial<SaveData>;

  const rawUnlocked: CharacterId[] = Array.isArray(parsed.unlockedCharacters)
    ? parsed.unlockedCharacters.filter((id): id is CharacterId => id in CHARACTER_MAP)
    : [];
  const uniqueUnlocked = Array.from(new Set<CharacterId>([...STARTER_CHARACTERS, ...rawUnlocked]));

  const rawCount = parsed.lastPlayerCount;
  const lastPlayerCount: 1 | 2 | 3 | 4 =
    rawCount === 2 || rawCount === 3 || rawCount === 4 ? rawCount : 1;
  const maxDanger = Math.min(
    5,
    Math.max(0, typeof parsed.maxDangerUnlocked === 'number' ? Math.floor(parsed.maxDangerUnlocked) : 0)
  ) as DangerLevel;
  const lastDanger = Math.min(
    maxDanger,
    Math.max(0, typeof parsed.lastDanger === 'number' ? Math.floor(parsed.lastDanger) : 0)
  ) as DangerLevel;

  const rawChars = Array.isArray(parsed.lastSlotCharacters) ? parsed.lastSlotCharacters : [];
  const lastSlotCharacters: [CharacterId, CharacterId, CharacterId, CharacterId] = [
    sanitizeChar(rawChars[0], uniqueUnlocked),
    sanitizeChar(rawChars[1] ?? 'brawler_melon', uniqueUnlocked),
    sanitizeChar(rawChars[2] ?? 'ranger_melon', uniqueUnlocked),
    sanitizeChar(rawChars[3] ?? 'tank_melon', uniqueUnlocked),
  ];

  const rawWeapons = Array.isArray(parsed.lastSlotWeapons) ? parsed.lastSlotWeapons : [];
  const lastSlotWeapons: [WeaponId | null, WeaponId | null, WeaponId | null, WeaponId | null] = [
    sanitizeWeapon(rawWeapons[0]),
    sanitizeWeapon(rawWeapons[1] ?? 'rind_slicer'),
    sanitizeWeapon(rawWeapons[2] ?? 'melon_slingshot'),
    sanitizeWeapon(rawWeapons[3] ?? 'watermelon_hammer'),
  ];

  return {
    unlockedCharacters: uniqueUnlocked,
    maxDangerUnlocked: maxDanger,
    bestWaves: parsed.bestWaves && typeof parsed.bestWaves === 'object' ? { ...parsed.bestWaves } : {},
    bestDangerByChar:
      parsed.bestDangerByChar && typeof parsed.bestDangerByChar === 'object'
        ? { ...parsed.bestDangerByChar }
        : {},
    bestWinBadgeByChar: (() => {
      const out: Partial<Record<CharacterId, WinBadgeId>> = {};
      if (parsed.bestWinBadgeByChar && typeof parsed.bestWinBadgeByChar === 'object') {
        for (const [k, v] of Object.entries(parsed.bestWinBadgeByChar)) {
          if (k in CHARACTER_MAP && typeof v === 'string' && VALID_WIN_BADGES.has(v)) {
            out[k as CharacterId] = v as WinBadgeId;
          }
        }
      }
      return out;
    })(),
    totalKills: Number(parsed.totalKills) || 0,
    totalSeeds: Number(parsed.totalSeeds) || 0,
    totalWins: Number(parsed.totalWins) || 0,
    totalDamageTaken: Number(parsed.totalDamageTaken) || 0,
    totalBossesDefeated: Number(parsed.totalBossesDefeated) || 0,
    totalHealed: Number(parsed.totalHealed) || 0,
    tierFourMerges: Number(parsed.tierFourMerges) || 0,
    meleeOnlyBestWave: Number(parsed.meleeOnlyBestWave) || 0,
    frostKills: Number(parsed.frostKills) || 0,
    bestLevel: Math.max(1, Number(parsed.bestLevel) || 1),
    maxTier2Weapons: Number(parsed.maxTier2Weapons) || 0,
    survivedLowHpWave: Boolean(parsed.survivedLowHpWave),
    highSpeedReached: Boolean(parsed.highSpeedReached),
    tier4ItemsBought: Number(parsed.tier4ItemsBought) || 0,
    engineeringKills: Number(parsed.engineeringKills) || 0,
    structuresBought: Number(parsed.structuresBought) || 0,
    dodgesTriggered: Number(parsed.dodgesTriggered) || 0,
    thornsDamageDealt: Number(parsed.thornsDamageDealt) || 0,
    totalDashes: Number(parsed.totalDashes) || 0,
    cursedWaveReached: Number(parsed.cursedWaveReached) || 0,
    architectBestWave: Number(parsed.architectBestWave) || 0,
    blobMadnessCleared: Boolean(parsed.blobMadnessCleared),
    mirrorArenaCleared: Boolean(parsed.mirrorArenaCleared),
    junkyardCleared: Boolean(parsed.junkyardCleared),
    gymCleared: Boolean(parsed.gymCleared),
    bossRushCleared: Boolean(parsed.bossRushCleared),
    maxSpeedPctReached: Number(parsed.maxSpeedPctReached) || 0,
    vsCompletions: Math.max(0, Number(parsed.vsCompletions) || 0),
    totalBurnTicks: Math.max(0, Number(parsed.totalBurnTicks) || 0),
    totalBurnsApplied: Math.max(0, Number(parsed.totalBurnsApplied) || 0),
    burningKills: Math.max(0, Number(parsed.burningKills) || 0),
    savedRun:
      parsed.savedRun && typeof parsed.savedRun === 'object' && Array.isArray((parsed.savedRun as { players?: unknown }).players)
        ? (parsed.savedRun as SaveData['savedRun'])
        : null,
    musicMuted: Boolean(parsed.musicMuted),
    sfxMuted: Boolean(parsed.sfxMuted),
    muted: Boolean(parsed.muted),
    lastPlayerCount,
    lastDanger,
    lastSlotCharacters,
    lastSlotWeapons,
  };
}

function loadStore(): SaveStoreV4 {
  const empty: SaveStoreV4 = {
    activeSlot: 0,
    slots: [createFreshSave(), createFreshSave(), createFreshSave()],
  };
  if (typeof window === 'undefined') return empty;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<SaveStoreV4>;
    const activeSlot: SaveSlotIndex =
      parsed.activeSlot === 1 || parsed.activeSlot === 2 ? parsed.activeSlot : 0;
    const rawSlots = Array.isArray(parsed.slots) ? parsed.slots : [];
    return {
      activeSlot,
      slots: [
        sanitizeSaveData(rawSlots[0]),
        sanitizeSaveData(rawSlots[1]),
        sanitizeSaveData(rawSlots[2]),
      ],
    };
  } catch {
    return empty;
  }
}

function persistStore(store: SaveStoreV4) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage errors
  }
}

export function getActiveSaveSlot(): SaveSlotIndex {
  return loadStore().activeSlot;
}

export function getSaveSlotSummaries(): [SaveSlotSummary, SaveSlotSummary, SaveSlotSummary] {
  const store = loadStore();
  return [0, 1, 2].map((i) => {
    const s = store.slots[i];
    return {
      slot: i as SaveSlotIndex,
      unlockedCount: s.unlockedCharacters.length,
      maxDangerUnlocked: s.maxDangerUnlocked,
      totalKills: s.totalKills,
      totalWins: s.totalWins,
      hasSavedRun: Boolean(s.savedRun),
      savedRunWave: s.savedRun?.wave ?? 0,
    };
  }) as [SaveSlotSummary, SaveSlotSummary, SaveSlotSummary];
}

export function loadSaveData(slot?: SaveSlotIndex): SaveData {
  const store = loadStore();
  const idx = slot ?? store.activeSlot;
  return store.slots[idx];
}

export function switchActiveSaveSlot(slot: SaveSlotIndex): SaveData {
  const store = loadStore();
  store.activeSlot = slot;
  persistStore(store);
  return store.slots[slot];
}

export function persistSaveData(save: SaveData, slot?: SaveSlotIndex) {
  const store = loadStore();
  const idx = slot ?? store.activeSlot;
  store.slots[idx] = save;
  persistStore(store);
}

export function resetSaveData(slot?: SaveSlotIndex): SaveData {
  const store = loadStore();
  const idx = slot ?? store.activeSlot;
  const fresh = createFreshSave();
  store.slots[idx] = fresh;
  persistStore(store);
  return fresh;
}

export function evaluateNewUnlocks(
  save: SaveData,
  context: {
    clearedWave: number;
    danger: DangerLevel;
    wonRun: boolean;
  }
): UnlockEvent[] {
  const events: UnlockEvent[] = [];

  if (context.wonRun && context.danger >= save.maxDangerUnlocked && save.maxDangerUnlocked < 5) {
    const nextDanger = (save.maxDangerUnlocked + 1) as DangerLevel;
    save.maxDangerUnlocked = nextDanger;
    events.push({
      kind: 'danger',
      id: `d_${nextDanger}`,
      name: `Danger ${nextDanger}`,
      reason: `Cleared Wave 20 on Danger ${context.danger}`,
    });
  }

  const unlockChar = (id: CharacterId, reason: string) => {
    if (!save.unlockedCharacters.includes(id)) {
      save.unlockedCharacters.push(id);
      events.push({
        kind: 'character',
        id,
        name: CHARACTER_MAP[id].name,
        reason,
      });
    }
  };

  const bestWaveAny = Math.max(0, ...Object.values(save.bestWaves).map((v) => v ?? 0), context.clearedWave);
  const bestD1Wave = context.danger >= 1 ? context.clearedWave : 0;
  const bestD2Wave = context.danger >= 2 ? context.clearedWave : 0;

  // HARDER PROGRESSION CURVE: almost impossible to unlock >1-2 cats in a single round!
  // Original 15 unlocks
  if (save.totalDamageTaken >= 1200 && save.survivedLowHpWave) unlockChar('juice_bomber', '1,200+ dmg taken & clutch wave');
  if (bestD1Wave >= 18 || (save.maxDangerUnlocked >= 2 && bestWaveAny >= 18)) unlockChar('rind_knight', 'Cleared W18 on Danger 1+');
  if (save.highSpeedReached && save.totalDashes >= 250) unlockChar('seed_sprinter', '250 dashes & +45% Move Speed');
  if (save.totalKills >= 2500) unlockChar('juicer_mage', '2,500 lifetime kills');
  if (save.meleeOnlyBestWave >= 18) unlockChar('vine_brawler', 'Reached W18 Melee-only');
  if (save.totalSeeds >= 10000) unlockChar('golden_cat', '10,000 lifetime Seeds');
  if (save.totalBossesDefeated >= 12) unlockChar('boss_hunter', 'Defeated 12 Bosses/Elites');
  if (context.wonRun && context.danger >= 1) unlockChar('ghost_melon', 'Won W20 on Danger 1+');
  if (save.tierFourMerges >= 8) unlockChar('twin_seed', '8 Tier IV merges');
  if (save.totalHealed >= 1500) unlockChar('vampire_melon', 'Healed 1,500 total HP');
  if (context.wonRun && context.danger >= 2) unlockChar('glass_cannon', 'Won W20 on Danger 2+');
  if (context.wonRun && context.danger >= 3) unlockChar('pacifist_melon', 'Won W20 on Danger 3+');
  if (save.frostKills >= 600) unlockChar('frost_melon', '600 chilled kills');
  if (save.maxTier2Weapons >= 6 && save.tierFourMerges >= 4) unlockChar('hoarder_cat', '6 T2+ wpns & 4 T4 merges');
  if (context.wonRun && context.danger >= 4) unlockChar('cosmic_melon', 'Won W20 on Danger 4+');

  // Turn 3 batch (16)
  if (save.totalDamageTaken >= 2500) unlockChar('mega_melon', '2,500 total damage taken');
  if (save.highSpeedReached && save.dodgesTriggered >= 80) unlockChar('mini_melon', '+45% Speed & 80 Dodges');
  if (bestD2Wave >= 16) unlockChar('cage_cat', 'Cleared W16 on Danger 2+');
  if (save.totalKills >= 4000) unlockChar('meadow_cat', '4,000 lifetime kills');
  if (bestD2Wave >= 18) unlockChar('corridor_cat', 'Cleared W18 on Danger 2+');
  if (save.totalSeeds >= 16000) unlockChar('circle_cat', '16,000 lifetime Seeds');
  if (save.totalBossesDefeated >= 20) unlockChar('split_lane_cat', 'Defeated 20 Bosses/Elites');
  if (save.totalSeeds >= 22000) unlockChar('magnet_melon', '22,000 lifetime Seeds');
  if (save.tierFourMerges >= 14) unlockChar('crit_lord', '14 Tier IV merges');
  if (save.totalHealed >= 3000) unlockChar('glass_tank', 'Healed 3,000 total HP');
  if (save.thornsDamageDealt >= 4500) unlockChar('thorns_cat', '4,500 Thorns damage dealt');
  if (save.tier4ItemsBought >= 10) unlockChar('alchemist_cat', 'Bought 10 Tier IV Scaling Items');
  if (save.frostKills >= 1200) unlockChar('splash_king', '1,200 chilled kills');
  if (save.totalWins >= 5) unlockChar('time_melon', 'Won 5 full runs');
  if (save.totalKills >= 7000) unlockChar('twin_ring_cat', '7,000 lifetime kills');
  if (context.wonRun && context.danger >= 5) unlockChar('chaos_melon', 'Won Wave 20 on Danger 5');

  // 5 New Engineering Cats
  if (save.engineeringKills >= 1000 && bestWaveAny >= 12) unlockChar('grand_architect', '1,000 Eng kills & W12');
  if (save.engineeringKills >= 300) unlockChar('wrench_cat', '300 Engineering kills');
  if (save.structuresBought >= 12) unlockChar('tinkerer_cat', 'Bought 12 Structures');
  if (save.engineeringKills >= 750) unlockChar('hive_keeper', '750 Engineering kills');
  if (save.structuresBought >= 25 && bestWaveAny >= 15) unlockChar('fortress_cat', '25 Structures & W15');

  // 10 New Stat Cats (Dodge, Thorns, Dash CD, Healing Bonus, Curse)
  if (save.dodgesTriggered >= 150) unlockChar('mirage_cat', '150 Dodges triggered');
  if (save.dodgesTriggered >= 350) unlockChar('slipstream_cat', '350 Dodges triggered');
  if (save.thornsDamageDealt >= 1500) unlockChar('cactus_melon', '1,500 Thorns damage');
  if (save.thornsDamageDealt >= 3000) unlockChar('iron_bramble', '3,000 Thorns damage');
  if (save.totalDashes >= 400) unlockChar('blink_cat', '400 total Dashes');
  if (save.totalDashes >= 800) unlockChar('momentum_cat', '800 total Dashes');
  if (save.totalHealed >= 2500) unlockChar('medic_melon', '2,500 HP healed');
  if (save.totalHealed >= 5000) unlockChar('bloom_cat', '5,000 HP healed');
  if (save.cursedWaveReached >= 14) unlockChar('hex_cat', 'Wave 14 w/ 15+ Curse');
  if (save.cursedWaveReached >= 18) unlockChar('omen_melon', 'Wave 18 w/ 20+ Curse');
  if (save.blobMadnessCleared) unlockChar('blobit', 'Cleared Blob Madness (W10)');
  if (save.maxSpeedPctReached >= 60) unlockChar('hypersonic', 'Reached +60% Move Speed in a run');
  if (save.mirrorArenaCleared) unlockChar('phantasm', 'Cleared Mirror Arena (W10)');
  if (save.junkyardCleared) unlockChar('new_mech', 'Cleared The Junkyard (W10)');
  if (save.gymCleared) unlockChar('gym_bro_cat', 'Cleared The Gym (W10)');
  if (save.bossRushCleared) unlockChar('final_melon', 'Cleared Boss Rush (W11)');
  if (save.vsCompletions >= 5) unlockChar('trickster', 'Completed 5 VS Mode matches');
  if (save.totalBurnTicks >= 300 || save.totalBurnsApplied >= 100) unlockChar('fuel_technician', 'Applied 100 burns or 300 burn ticks');
  if (save.burningKills >= 40) unlockChar('forest_burner', 'Defeated 40 burning enemies');
  if (save.totalHealed >= 2000 && save.totalBossesDefeated >= 3) unlockChar('brewster', 'Healed 2,000 HP & beat 3 bosses');
  // 8 Brand-new signature character challenges
  if (save.totalDashes >= 60 && save.totalHealed >= 1500) unlockChar('conductor_vex', 'Dashed 60 times & healed 1,500 HP');
  if (save.totalSeeds >= 1200 && save.engineeringKills >= 120) unlockChar('magneto_pup', '1,200 Seeds & 120 Engineering kills');
  if (save.meleeOnlyBestWave >= 8 || save.dodgesTriggered >= 60) unlockChar('origami_ronin', 'Wave 8 melee-only or 60 dodges');
  if (save.tierFourMerges >= 2 || save.totalHealed >= 3500) unlockChar('chrono_chef', '2 Tier IV merges or 3,500 HP healed');
  if (save.totalBossesDefeated >= 5) unlockChar('captain_barnacle', 'Defeated 5 bosses');
  if (save.maxDangerUnlocked >= 1 || save.frostKills >= 80) unlockChar('solaris_prism', 'Unlocked Danger 1 or 80 Frost kills');
  if (save.totalKills >= 800 || save.vsCompletions >= 2) unlockChar('bone_dj', '800 kills or 2 VS matches');
  if (save.totalDamageTaken >= 3000 || save.thornsDamageDealt >= 500) unlockChar('tecton', '3,000 damage taken or 500 Thorns dmg');

  return events;
}

export function isBossRushUnlocked(save: SaveData): boolean {
  return Boolean(save.blobMadnessCleared && save.mirrorArenaCleared && save.junkyardCleared && save.gymCleared);
}

export function getUnlockProgressText(id: CharacterId, save: SaveData): string {
  const bestWave = Math.max(0, ...Object.values(save.bestWaves).map((v) => v ?? 0));
  switch (id) {
    case 'melon_cat':
    case 'brawler_melon':
    case 'ranger_melon':
    case 'tank_melon':
    case 'sprinter_melon':
    case 'scout_melon':
      return 'Unlocked';
    case 'juice_bomber': return `Dmg ${Math.min(save.totalDamageTaken, 1200)}/1,200 · Clutch: ${save.survivedLowHpWave ? 'Done' : 'No'}`;
    case 'rind_knight': return `W18 on D1+ (Best W${bestWave}, D${save.maxDangerUnlocked})`;
    case 'seed_sprinter': return `Dash ${Math.min(save.totalDashes, 250)}/250 · +45% Spd: ${save.highSpeedReached ? 'Yes' : 'No'}`;
    case 'juicer_mage': return `${Math.min(save.totalKills, 2500)}/2,500 kills`;
    case 'vine_brawler': return `Melee W${Math.min(save.meleeOnlyBestWave, 18)}/18`;
    case 'golden_cat': return `${Math.min(save.totalSeeds, 10000)}/10,000 seeds`;
    case 'boss_hunter': return `${Math.min(save.totalBossesDefeated, 12)}/12 bosses`;
    case 'ghost_melon': return `Win W20 on D1+ (Max D${save.maxDangerUnlocked})`;
    case 'twin_seed': return `${Math.min(save.tierFourMerges, 8)}/8 T4 merges`;
    case 'vampire_melon': return `${Math.min(save.totalHealed, 1500)}/1,500 healed`;
    case 'glass_cannon': return `Win W20 on D2+ (Max D${save.maxDangerUnlocked})`;
    case 'pacifist_melon': return `Win W20 on D3+ (Max D${save.maxDangerUnlocked})`;
    case 'frost_melon': return `${Math.min(save.frostKills, 600)}/600 chilled`;
    case 'hoarder_cat': return `T2+ ${Math.min(save.maxTier2Weapons, 6)}/6 · T4 ${Math.min(save.tierFourMerges, 4)}/4`;
    case 'cosmic_melon': return `Win W20 on D4+ (Max D${save.maxDangerUnlocked})`;
    case 'mega_melon': return `${Math.min(save.totalDamageTaken, 2500)}/2,500 dmg`;
    case 'mini_melon': return `Dodge ${Math.min(save.dodgesTriggered, 80)}/80 · +45% Spd: ${save.highSpeedReached ? 'Yes' : 'No'}`;
    case 'cage_cat': return `Clear W16 on D2+`;
    case 'meadow_cat': return `${Math.min(save.totalKills, 4000)}/4,000 kills`;
    case 'corridor_cat': return `Clear W18 on D2+`;
    case 'circle_cat': return `${Math.min(save.totalSeeds, 16000)}/16,000 seeds`;
    case 'split_lane_cat': return `${Math.min(save.totalBossesDefeated, 20)}/20 bosses`;
    case 'magnet_melon': return `${Math.min(save.totalSeeds, 22000)}/22,000 seeds`;
    case 'crit_lord': return `${Math.min(save.tierFourMerges, 14)}/14 T4 merges`;
    case 'glass_tank': return `${Math.min(save.totalHealed, 3000)}/3,000 healed`;
    case 'thorns_cat': return `${Math.min(save.thornsDamageDealt, 4500)}/4,500 thorns`;
    case 'alchemist_cat': return `${Math.min(save.tier4ItemsBought, 10)}/10 T4 items`;
    case 'splash_king': return `${Math.min(save.frostKills, 1200)}/1,200 chilled`;
    case 'time_melon': return `${Math.min(save.totalWins, 5)}/5 wins`;
    case 'twin_ring_cat': return `${Math.min(save.totalKills, 7000)}/7,000 kills`;
    case 'chaos_melon': return `Win W20 on D5`;
    case 'grand_architect': return `Eng ${Math.min(save.engineeringKills, 1000)}/1,000 · W${Math.min(bestWave, 12)}/12`;
    case 'wrench_cat': return `Eng ${Math.min(save.engineeringKills, 300)}/300 kills`;
    case 'tinkerer_cat': return `Struct ${Math.min(save.structuresBought, 12)}/12`;
    case 'hive_keeper': return `Eng ${Math.min(save.engineeringKills, 750)}/750 kills`;
    case 'fortress_cat': return `Struct ${Math.min(save.structuresBought, 25)}/25 · W${Math.min(bestWave, 15)}/15`;
    case 'mirage_cat': return `Dodge ${Math.min(save.dodgesTriggered, 150)}/150`;
    case 'slipstream_cat': return `Dodge ${Math.min(save.dodgesTriggered, 350)}/350`;
    case 'cactus_melon': return `Thorns ${Math.min(save.thornsDamageDealt, 1500)}/1,500`;
    case 'iron_bramble': return `Thorns ${Math.min(save.thornsDamageDealt, 3000)}/3,000`;
    case 'blink_cat': return `Dash ${Math.min(save.totalDashes, 400)}/400`;
    case 'momentum_cat': return `Dash ${Math.min(save.totalDashes, 800)}/800`;
    case 'medic_melon': return `Heal ${Math.min(save.totalHealed, 2500)}/2,500`;
    case 'bloom_cat': return `Heal ${Math.min(save.totalHealed, 5000)}/5,000`;
    case 'hex_cat': return `Cursed W${Math.min(save.cursedWaveReached, 14)}/14 (15+ Curse)`;
    case 'omen_melon': return `Cursed W${Math.min(save.cursedWaveReached, 18)}/18 (20+ Curse)`;
    case 'blobit': return save.blobMadnessCleared ? 'Unlocked!' : 'Beat Wave 10 of Blob Madness';
    case 'hypersonic': return save.maxSpeedPctReached >= 60 ? 'Unlocked!' : `Best Move Speed: +${Math.round(save.maxSpeedPctReached)}% / +60%`;
    case 'phantasm': return save.mirrorArenaCleared ? 'Unlocked!' : 'Beat Wave 10 of Mirror Arena';
    case 'new_mech': return save.junkyardCleared ? 'Unlocked!' : 'Beat Wave 10 of The Junkyard';
    case 'gym_bro_cat': return save.gymCleared ? 'Unlocked!' : 'Beat Wave 10 of The Gym';
    case 'trickster': return save.vsCompletions >= 5 ? 'Unlocked!' : `VS Matches: ${Math.min(save.vsCompletions, 5)}/5`;
    case 'final_melon': return save.bossRushCleared ? 'Unlocked!' : 'Beat Boss Rush (W11)';
    case 'fuel_technician': return `Burns ${Math.min(save.totalBurnsApplied, 100)}/100 or Ticks ${Math.min(save.totalBurnTicks, 300)}/300`;
    case 'forest_burner': return `Burning Kills ${Math.min(save.burningKills, 40)}/40`;
    case 'brewster': return `Heal ${Math.min(save.totalHealed, 2000)}/2,000 · Bosses ${Math.min(save.totalBossesDefeated, 3)}/3`;
    case 'conductor_vex': return `Dash ${Math.min(save.totalDashes, 60)}/60 · Heal ${Math.min(save.totalHealed, 1500)}/1,500`;
    case 'magneto_pup': return `Seeds ${Math.min(save.totalSeeds, 1200)}/1,200 · Eng ${Math.min(save.engineeringKills, 120)}/120`;
    case 'origami_ronin': return `Melee W${Math.min(save.meleeOnlyBestWave, 8)}/8 or Dodge ${Math.min(save.dodgesTriggered, 60)}/60`;
    case 'chrono_chef': return `T4 ${Math.min(save.tierFourMerges, 2)}/2 or Heal ${Math.min(save.totalHealed, 3500)}/3,500`;
    case 'captain_barnacle': return `Bosses ${Math.min(save.totalBossesDefeated, 5)}/5`;
    case 'solaris_prism': return `D1 (${save.maxDangerUnlocked >= 1 ? 'Done' : 'No'}) or Frost ${Math.min(save.frostKills, 80)}/80`;
    case 'bone_dj': return `Kills ${Math.min(save.totalKills, 800)}/800 or VS ${Math.min(save.vsCompletions, 2)}/2`;
    case 'tecton': return `Dmg ${Math.min(save.totalDamageTaken, 3000)}/3,000 or Thorns ${Math.min(save.thornsDamageDealt, 500)}/500`;
  }
}
