import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Ban,
  Cpu,
  Lock,
  Merge,
  RefreshCw,
  Shield,
  Sparkles,
  Sprout,
  Trash2,
  Unlock,
  Wrench,
} from 'lucide-react';
import {
  ARENA_CONFIGS,
  ARCHITECT_ITEM_MAP,
  CHARACTER_MAP,
  DANGER_MAP,
  ITEM_MAP,
  STAT_TOOLTIPS,
  STRUCTURE_MAP,
  TIER_COLORS,
  WEAPON_MAP,
  WEAPON_SETS,
  getEffectiveWeaponStats,
  getNecroGhostTitle,
  getNecroNextThreshold,
  getNecroSkeletonTitle,
  getPlayerBinding,
  getWeaponSellValue,
} from '../game/data';
import {
  ArchitectItemId,
  HudSnapshot,
  PassiveItemDef,
  PlayerHudSnapshot,
  PlayerSlotIndex,
  StructureId,
  WeaponId,
  WeaponSetId,
} from '../game/types';
import { MelonPortrait } from './MelonPortrait';
import { ArchitectItemIcon, ItemIcon, StructureIcon, WeaponIcon } from './WeaponIcon';

interface SplitShopScreenProps {
  snap: HudSnapshot;
  onChooseLevelUp: (slot: PlayerSlotIndex, choiceId: string) => void;
  onRerollLevelUp: (slot: PlayerSlotIndex) => void;
  onBuy: (slot: PlayerSlotIndex, offerUid: string) => void;
  onToggleLock: (slot: PlayerSlotIndex, offerUid: string) => void;
  onToggleBan: (slot: PlayerSlotIndex, offerUid: string) => void;
  onRerollShop: (slot: PlayerSlotIndex) => void;
  onCombine: (slot: PlayerSlotIndex, weaponUid: string) => void;
  onSell: (slot: PlayerSlotIndex, weaponUid: string) => void;
  onNextWave: () => void;
}

function getTier4LivePreview(item: PassiveItemDef, p: PlayerHudSnapshot, seeds: number): string | null {
  switch (item.scalingKey) {
    case 'rind_reactor': {
      const armor = Math.max(0, p.stats.armor);
      return `Now: +${Math.round(armor * 3)}% All Dmg (from ${p.stats.armor} Armor)`;
    }
    case 'seed_vault': {
      const est = Math.min(150, Math.round(seeds * 0.15));
      return `Next wave: +${est} bonus Seeds (cap +150/wave)`;
    }
    case 'blood_chalice': {
      return `At 50% HP: +25% Crit & +12.5% Life Steal (max +50% / +25%)`;
    }
    case 'overclock_juice': {
      const spd = Math.max(0, p.stats.moveSpeedPct + 6);
      return `With +6% Spd: +${Math.round(spd)}% Atk Spd & +${Math.round(spd * 0.3)} Ranged`;
    }
    case 'crown_of_seeds': {
      const w = p.weapons.length;
      return `Now (${w} wpn): +${w * 6}% Dmg, +${w * 2} Armor, +${w * 5}% Luck`;
    }
    case 'phantom_core': {
      const dg = Math.max(0, p.stats.dodge + 6);
      return `With +6% Dodge: +${Math.round(dg * 0.8)}% Crit & +${Math.round(dg * 0.5)}% Move Spd`;
    }
    case 'briar_heart': {
      const th = Math.max(0, p.stats.thorns + 8);
      return `With +8 Thorns: +${Math.floor(th / 3)} Armor & +${(Math.floor(th / 3) * 0.6).toFixed(1)} Melee`;
    }
    case 'hex_idol': {
      const cu = Math.max(0, p.stats.curse + 8);
      return `With +8 Curse: +${Math.round(cu * 1.4)}% All Dmg & +${Math.round(cu * 0.8)}% Luck`;
    }
    case 'blueprint_core': {
      const structs = Object.values(p.structures).reduce((a, b) => a + b, 0);
      const engWpns = p.weapons.filter((w) => WEAPON_MAP[w.id]?.kind === 'engineering').length;
      const total = structs + engWpns;
      return `Now (${total} deployed): +${total * 6}% Atk Spd & +${total * 4} Max HP*`;
    }
    case 'vital_prism': {
      const hb = Math.max(0, p.stats.healingBonusPct + 15);
      return `With +15% Heal: +${Math.round(hb * 0.4)} Max HP* & +${(hb * 0.05).toFixed(2)} HP/s`;
    }
    case 'sepulcher_grimoire': {
      const earned = p.totalSoulsEarned ?? 0;
      const steps = Math.floor(earned / 25);
      return `Now (${earned} Souls earned): +${steps * 4}% Dmg & +${steps * 2} Soulbound`;
    }
    case 'crown_of_hollow_kings': {
      const sb = Math.max(0, p.stats.soulbound);
      const steps = Math.floor(sb / 10);
      return `Now (${sb} Soulbound): +${steps * 6}% Dmg & +${steps} Armor`;
    }
    case 'celestial_codex': {
      const st = Math.max(0, p.stats.starlight);
      return `Now: +${Math.round(st * 0.4)}% Crit & +${Math.round(st * 0.3)} Ranged (from ${st} Starlight)`;
    }
    case 'astrolabe_heart': {
      const st = Math.max(0, p.stats.starlight);
      return `Now: +${Math.round(st * 0.5)}% All Dmg & wider constellation links`;
    }
    case 'volcanic_anvil': {
      const arm = Math.max(0, p.stats.armor);
      return `Now: +${Math.round(arm * 3)}% All Dmg & +${arm * 2} Temper (from ${arm} Armor)`;
    }
    case 'sovereign_hammer_seal': {
      const tp = Math.max(0, p.stats.temper);
      const step = Math.floor(tp / 10);
      return `Now: +${step * 3} Melee & +${step * 3} Elem Dmg (from ${tp} Temper)`;
    }
    case 'elder_puffball': {
      const my = Math.max(0, p.stats.mycelium);
      return `Now: +${Math.round(my * 0.5)}% Heal Bonus & turret healing pulses`;
    }
    case 'bioluminescent_heart': {
      const my = Math.max(0, p.stats.mycelium);
      return `Now: +${Math.round(my * 0.4)} Max HP & +${Math.round(my * 0.4)}% Elem Dmg`;
    }
    default:
      return null;
  }
}

const REALM_SHOP_THEMES = {
  graveyard: {
    label: 'The Graveyard Shop',
    subtitle: 'Carved Headstones & Wrought Iron · 10 Graveyard Relics + Soulbound Weapons',
    panelBg: 'bg-[#161a1e]',
    headerBg: 'bg-gradient-to-r from-[#252d30] via-[#1c2226] to-[#161a1e]',
    headerBorder: 'border-[#3ee89b]/45',
    borderColor: '#3ee89b',
    titleText: 'text-[#9cf6d9]',
    subText: 'text-[#c9c2b2]',
    accentHex: '#3ee89b',
  },
  starlight: {
    label: 'Starlight Archive',
    subtitle: 'Celestial Brass Atlas · 10 Exclusive Starlight Tomes + Weighted Arcane Weapons',
    panelBg: 'bg-[#0c1428]',
    headerBg: 'bg-gradient-to-r from-[#172554] via-[#101c3d] to-[#0c1326]',
    headerBorder: 'border-[#fbbf24]/50',
    borderColor: '#7dd3fc',
    titleText: 'text-[#fef08a]',
    subText: 'text-[#bae6fd]',
    accentHex: '#fbbf24',
  },
  forge: {
    label: 'Volcanic Forge',
    subtitle: 'Soot & Molten Anvil · 10 Exclusive Forge Relics + Weighted Heavy Weapons',
    panelBg: 'bg-[#18100d]',
    headerBg: 'bg-gradient-to-r from-[#431407] via-[#27120c] to-[#1a1210]',
    headerBorder: 'border-[#f97316]/55',
    borderColor: '#f97316',
    titleText: 'text-[#fed7aa]',
    subText: 'text-[#fdba74]',
    accentHex: '#f97316',
  },
  fungal: {
    label: 'Mycelial Grotto',
    subtitle: 'Bioluminescent Apothecary · 10 Exclusive Fungal Curios + Weighted Spore Weapons',
    panelBg: 'bg-[#0d1919]',
    headerBg: 'bg-gradient-to-r from-[#115e59] via-[#103032] to-[#0d1c1d]',
    headerBorder: 'border-[#2dd4bf]/50',
    borderColor: '#2dd4bf',
    titleText: 'text-[#99f6e4]',
    subText: 'text-[#fda4af]',
    accentHex: '#2dd4bf',
  },
} as const;

export function SplitShopScreen({
  snap,
  onChooseLevelUp,
  onRerollLevelUp,
  onBuy,
  onToggleLock,
  onToggleBan,
  onRerollShop,
  onCombine,
  onSell,
  onNextWave,
}: SplitShopScreenProps) {
  const count = snap.players.length;
  // Simultaneous cursor index per player: 0..3 = offer/level-up card, 4 = reroll button
  const [cursors, setCursors] = useState<[number, number, number, number]>([0, 0, 0, 0]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      const moveSlot = (slot: PlayerSlotIndex, dir: -1 | 1 | -2 | 2) => {
        const p = snap.players[slot];
        if (!p) return;
        const maxIdx = p.pendingLevelUps > 0 ? p.levelUpChoices.length : p.shopOffers.length;
        setCursors((prev) => {
          const next = [...prev] as [number, number, number, number];
          let idx = next[slot] + dir;
          if (idx < 0) idx = maxIdx;
          if (idx > maxIdx) idx = 0;
          next[slot] = idx;
          return next;
        });
      };

      const confirmSlot = (slot: PlayerSlotIndex) => {
        const p = snap.players[slot];
        if (!p) return;
        const idx = cursors[slot];
        if (p.pendingLevelUps > 0) {
          if (idx >= p.levelUpChoices.length) {
            onRerollLevelUp(slot);
          } else {
            const ch = p.levelUpChoices[idx];
            if (ch) onChooseLevelUp(slot, ch.id);
          }
        } else {
          if (idx >= p.shopOffers.length) {
            onRerollShop(slot);
          } else {
            const offer = p.shopOffers[idx];
            if (offer && !offer.purchased) onBuy(slot, offer.uid);
          }
        }
      };

      // P1: WASD + ShiftLeft
      if (code === 'KeyA') { e.preventDefault(); moveSlot(0, -1); }
      else if (code === 'KeyD') { e.preventDefault(); moveSlot(0, 1); }
      else if (code === 'KeyW') { e.preventDefault(); moveSlot(0, -2); }
      else if (code === 'KeyS') { e.preventDefault(); moveSlot(0, 2); }
      else if (code === 'ShiftLeft') { e.preventDefault(); confirmSlot(0); }
      // P2: 2P -> Arrows + ShiftRight | 3-4P -> TFGH + R
      else if (count === 2) {
        if (code === 'ArrowLeft') { e.preventDefault(); moveSlot(1, -1); }
        else if (code === 'ArrowRight') { e.preventDefault(); moveSlot(1, 1); }
        else if (code === 'ArrowUp') { e.preventDefault(); moveSlot(1, -2); }
        else if (code === 'ArrowDown') { e.preventDefault(); moveSlot(1, 2); }
        else if (code === 'ShiftRight') { e.preventDefault(); confirmSlot(1); }
      } else if (count === 3) {
        if (code === 'KeyF') { e.preventDefault(); moveSlot(1, -1); }
        else if (code === 'KeyH') { e.preventDefault(); moveSlot(1, 1); }
        else if (code === 'KeyT') { e.preventDefault(); moveSlot(1, -2); }
        else if (code === 'KeyG') { e.preventDefault(); moveSlot(1, 2); }
        else if (code === 'KeyR') { e.preventDefault(); confirmSlot(1); }
        // P3 in 3P mode: Arrows + ShiftRight
        else if (code === 'ArrowLeft') { e.preventDefault(); moveSlot(2, -1); }
        else if (code === 'ArrowRight') { e.preventDefault(); moveSlot(2, 1); }
        else if (code === 'ArrowUp') { e.preventDefault(); moveSlot(2, -2); }
        else if (code === 'ArrowDown') { e.preventDefault(); moveSlot(2, 2); }
        else if (code === 'ShiftRight') { e.preventDefault(); confirmSlot(2); }
      } else if (count >= 4) {
        if (code === 'KeyF') { e.preventDefault(); moveSlot(1, -1); }
        else if (code === 'KeyH') { e.preventDefault(); moveSlot(1, 1); }
        else if (code === 'KeyT') { e.preventDefault(); moveSlot(1, -2); }
        else if (code === 'KeyG') { e.preventDefault(); moveSlot(1, 2); }
        else if (code === 'KeyR') { e.preventDefault(); confirmSlot(1); }
        // P3 in 4P mode: IJKL + U
        else if (code === 'KeyJ') { e.preventDefault(); moveSlot(2, -1); }
        else if (code === 'KeyL') { e.preventDefault(); moveSlot(2, 1); }
        else if (code === 'KeyI') { e.preventDefault(); moveSlot(2, -2); }
        else if (code === 'KeyK') { e.preventDefault(); moveSlot(2, 2); }
        else if (code === 'KeyU') { e.preventDefault(); confirmSlot(2); }
        // P4 in 4P mode: Arrows + ShiftRight
        else if (code === 'ArrowLeft') { e.preventDefault(); moveSlot(3, -1); }
        else if (code === 'ArrowRight') { e.preventDefault(); moveSlot(3, 1); }
        else if (code === 'ArrowUp') { e.preventDefault(); moveSlot(3, -2); }
        else if (code === 'ArrowDown') { e.preventDefault(); moveSlot(3, 2); }
        else if (code === 'ShiftRight') { e.preventDefault(); confirmSlot(3); }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [count, cursors, snap.players, onBuy, onChooseLevelUp, onRerollLevelUp, onRerollShop]);

  const nextWave = snap.wave + 1;
  const dangerDef = DANGER_MAP[snap.danger];
  const isBlobMadness = snap.mode === 'blob_madness';
  const isMirrorArena = snap.mode === 'mirror_arena';
  const isJunkyard = snap.mode === 'junkyard';
  const isGym = snap.mode === 'gym';
  const isGraveyard = snap.mode === 'graveyard';
  const isBonusMode = isBlobMadness || isMirrorArena || isJunkyard || isGym || isGraveyard;
  const isNextBoss = isBonusMode
    ? nextWave === snap.maxWaves || (snap.isEndless && nextWave % 10 === 0)
    : nextWave === 10 || nextWave === 20 || (snap.isEndless && nextWave % 10 === 0);
  const isNextElite = !isBonusMode && dangerDef.eliteWaves.includes(nextWave);
  const nextBossName = isBlobMadness
    ? 'King Blobfish'
    : isMirrorArena
      ? 'The Prism Sovereign'
      : isJunkyard
        ? 'The Old Mech'
        : isGym
          ? 'Big Al'
          : isGraveyard
            ? 'Lord Sepulcher'
            : dangerDef.bossName;
  const pendingPlayers = snap.players.filter((p) => p.pendingLevelUps > 0);
  const isCompactFour = count >= 3;

  return (
    <div className="fixed inset-0 z-30 flex flex-col p-2 sm:p-3 bg-[#0f1115]/96 backdrop-blur-sm overflow-y-auto melon-scroll">
      <div className="w-full max-w-[1620px] mx-auto flex flex-col gap-2.5 flex-1 min-h-0">
        {/* Shared Brotato-Style Top Bar — Non-blocking co-op (simultaneous 1–4P!) */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 bg-gradient-to-b from-[#1e2228] to-[#171a1f] border border-[#3a404a] rounded-xl px-4 py-2 shrink-0 shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#f3f2ee] whitespace-nowrap">
              Shop · Wave <span className="font-mono-num">{snap.wave}</span> Cleared
            </h2>
            <span className="text-xs text-[#9ea5b0] font-mono-num">
              {isBlobMadness ? (
                <span className="text-[#ff87c6] font-bold">Blob Madness</span>
              ) : isMirrorArena ? (
                <span className="text-[#8cf5ff] font-bold">Mirror Arena</span>
              ) : isJunkyard ? (
                <span className="text-[#f5be41] font-bold">The Junkyard</span>
              ) : isGym ? (
                <span className="text-[#ff8a8a] font-bold">The Gym</span>
              ) : isGraveyard ? (
                <span className="text-[#3ee89b] font-bold">The Graveyard</span>
              ) : (
                `D${snap.danger} · ${ARENA_CONFIGS[snap.arenaShape].name}`
              )}{' '}
              {count === 1 ? `· Lv ${snap.players[0]?.level ?? snap.level}` : '· Individual Banks'}
              {isNextBoss && (
                <span className="ml-2 text-[#ff6478] font-bold">
                  · SOLO BOSS NEXT ({nextBossName})
                </span>
              )}
              {!isNextBoss && isNextElite && (
                <span className="ml-2 text-[#f5be41] font-bold">· ELITE NEXT</span>
              )}
              {snap.inflationMult > 1.005 && (
                <span
                  className="ml-2 text-[#fbbf24] font-bold"
                  title="Shop item & weapon prices inflate each wave; reroll cost never inflates"
                >
                  · Inflation +{Math.round((snap.inflationMult - 1) * 100)}%
                </span>
              )}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {pendingPlayers.length > 0 && (
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2e2313] border border-[#f5be41]/60 text-[#ffe191] text-xs font-semibold"
                title="Unpicked level-ups stay queued for the next shop if you start early"
              >
                <Sparkles size={13} />
                <span>
                  {pendingPlayers.map((pl) => `${pl.label} LV×${pl.pendingLevelUps}`).join(' · ')}
                  <span className="opacity-75 ml-1">(queues if skipped)</span>
                </span>
              </div>
            )}

            {count === 1 && (
              <div className="inline-flex items-center gap-1.5 font-mono-num text-xl font-bold text-[#f5be41] px-3 py-1 rounded-lg bg-[#111317] border border-[#363c46]">
                <Sprout size={18} />
                {snap.players[0]?.seeds ?? snap.seeds}
                {(snap.players[0]?.bagSeeds ?? snap.bagSeeds) > 0 && (
                  <span className="text-xs text-[#d6c28f] ml-1">
                    +{snap.players[0]?.bagSeeds ?? snap.bagSeeds} bag
                  </span>
                )}
              </div>
            )}

            <button
              onClick={onNextWave}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7ce85b] hover:bg-[#8ef06f] active:scale-[0.98] text-[#111610] font-display font-bold text-sm sm:text-base transition-all whitespace-nowrap cursor-pointer shadow-[0_4px_14px_rgba(124,232,91,0.28)]"
            >
              <span>Start Wave {nextWave}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* Simultaneous Active Player Panels (1P wide | 2P side-by-side | 3P 3-column | 4P explicit TL/BL/TR/BR!) */}
        <div
          className={`grid gap-2.5 flex-1 min-h-0 ${
            count === 3
              ? 'grid-cols-1 md:grid-cols-3'
              : count === 4
                ? 'grid-cols-1 md:grid-cols-2 md:grid-rows-2'
                : count === 2
                  ? 'grid-cols-1 md:grid-cols-2'
                  : 'grid-cols-1'
          }`}
        >
          {snap.players.map((p) => {
            const binding = getPlayerBinding(p.slot, count as 1 | 2 | 3 | 4);
            const cornerClass =
              count === 4
                ? p.slot === 0
                  ? 'md:col-start-1 md:row-start-1'
                  : p.slot === 1
                    ? 'md:col-start-1 md:row-start-2'
                    : p.slot === 2
                      ? 'md:col-start-2 md:row-start-1'
                      : 'md:col-start-2 md:row-start-2'
                : '';
            return (
              <div key={p.slot} className={`min-h-0 min-w-0 flex flex-col ${cornerClass}`}>
                <PlayerShopPanel
                  p={p}
                  seeds={p.seeds}
                  isSplitTwo={count === 2}
                  isCompactFour={isCompactFour}
                  cursorIdx={cursors[p.slot]}
                  moveKeysLabel={binding.moveKeys}
                  confirmKeyLabel={binding.dashKey}
                  onChooseLevelUp={onChooseLevelUp}
                  onRerollLevelUp={onRerollLevelUp}
                  onBuy={onBuy}
                  onToggleLock={onToggleLock}
                  onToggleBan={onToggleBan}
                  onRerollShop={onRerollShop}
                  onCombine={onCombine}
                  onSell={onSell}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface PlayerShopPanelProps {
  p: PlayerHudSnapshot;
  seeds: number;
  isSplitTwo: boolean;
  isCompactFour: boolean;
  cursorIdx: number;
  moveKeysLabel: string;
  confirmKeyLabel: string;
  onChooseLevelUp: (slot: PlayerSlotIndex, choiceId: string) => void;
  onRerollLevelUp: (slot: PlayerSlotIndex) => void;
  onBuy: (slot: PlayerSlotIndex, offerUid: string) => void;
  onToggleLock: (slot: PlayerSlotIndex, offerUid: string) => void;
  onToggleBan: (slot: PlayerSlotIndex, offerUid: string) => void;
  onRerollShop: (slot: PlayerSlotIndex) => void;
  onCombine: (slot: PlayerSlotIndex, weaponUid: string) => void;
  onSell: (slot: PlayerSlotIndex, weaponUid: string) => void;
}

function PlayerShopPanel({
  p,
  seeds,
  isSplitTwo,
  isCompactFour,
  cursorIdx,
  moveKeysLabel,
  confirmKeyLabel,
  onChooseLevelUp,
  onRerollLevelUp,
  onBuy,
  onToggleLock,
  onToggleBan,
  onRerollShop,
  onCombine,
  onSell,
}: PlayerShopPanelProps) {
  const charDef = CHARACTER_MAP[p.characterId];
  const isArchitect = Boolean(charDef.isArchitect && p.architectTurret);
  const realmTheme = charDef.exclusiveShopTheme ? REALM_SHOP_THEMES[charDef.exclusiveShopTheme] : null;
  const isLevelUp = p.pendingLevelUps > 0;
  const mergeCounts = new Map<string, number>();
  const setCounts = new Map<WeaponSetId, number>();

  for (const w of p.weapons) {
    if (w.tier < 4) {
      const k = `${w.id}_${w.tier}`;
      mergeCounts.set(k, (mergeCounts.get(k) ?? 0) + 1);
    }
    const def = WEAPON_MAP[w.id];
    if (def) {
      for (const s of def.sets) {
        setCounts.set(s, (setCounts.get(s) ?? 0) + 1);
      }
    }
  }

  const ownedItems = Object.entries(p.items).filter(([, qty]) => qty > 0);
  const ownedStructures = Object.entries(p.structures).filter(([, qty]) => qty > 0);
  const totalStructures = ownedStructures.reduce((acc, [, q]) => acc + q, 0);
  const structureCap = 6 + (charDef.extraStructureCap ?? 0);
  const useWideSidebar = !isSplitTwo && !isCompactFour;
  const rerollFocused = isLevelUp
    ? cursorIdx === p.levelUpChoices.length
    : cursorIdx === p.shopOffers.length;

  return (
    <div
      className={`flex flex-col border-2 rounded-xl overflow-hidden min-h-0 shadow-xl ${
        realmTheme ? realmTheme.panelBg : 'bg-[#181b21]'
      }`}
      style={{ borderColor: realmTheme ? realmTheme.borderColor : isArchitect ? '#47c8ff' : p.color }}
    >
      {/* Player Header */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b ${
          realmTheme
            ? `${realmTheme.headerBg} ${realmTheme.headerBorder}`
            : isArchitect
              ? 'bg-gradient-to-r from-[#10232e] to-[#131820] border-[#47c8ff]/35'
              : 'bg-[#121418] border-[#2c313a]'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <MelonPortrait characterId={p.characterId} size={42} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 leading-tight">
              <span className="font-mono-num font-bold text-sm" style={{ color: p.color }}>
                {p.label}
              </span>
              <span className={`font-display font-bold text-lg truncate ${realmTheme ? realmTheme.titleText : 'text-[#f3f2ee]'}`}>
                {charDef.name}
              </span>
              {realmTheme && (
                <span className={`text-[10px] font-mono-num font-bold ${realmTheme.subText}`}>
                  · {realmTheme.label}
                </span>
              )}
              {isArchitect && (
                <span className="inline-flex items-center gap-1 text-[10px] font-mono-num font-bold text-[#8fe2ff]">
                  <Cpu size={11} /> Mega-Turret Engineer
                </span>
              )}
              {p.bodyScale !== 1 && (
                <span className="text-[10px] font-mono-num font-bold text-[#8fd3ff]">
                  · {p.bodyScale}× size
                </span>
              )}
            </div>
            <div className="text-xs text-[#9ea5b0] font-mono-num mt-0.5">
              HP {p.maxHp} · Armor {p.stats.armor} · Dodge {p.stats.dodge}% · Dmg{' '}
              {p.stats.damagePct >= 0 ? '+' : ''}
              {p.stats.damagePct}% · Curse {p.stats.curse}
              {charDef.id === 'necromancer' && ` · Soulbound ${p.stats.soulbound} · Souls ${p.souls ?? 0}`}
              {charDef.id === 'astra_scribe' && ` · Starlight ${p.stats.starlight}`}
              {charDef.id === 'cinder_smith' && ` · Temper ${p.stats.temper}`}
              {charDef.id === 'myco_brewer' && ` · Mycelium ${p.stats.mycelium}`}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 font-mono-num text-sm font-bold text-[#f5be41] px-2.5 py-1 rounded-lg bg-[#0d0f13] border border-[#363c46]">
            <Sprout size={14} />
            {p.seeds}
            {p.bagSeeds > 0 && (
              <span className="text-[10px] text-[#d6c28f]">+{p.bagSeeds}</span>
            )}
          </div>
          <span className="text-[11px] font-mono-num font-bold text-[#8cf56c] px-2 py-1 rounded-lg bg-[#0d0f13] border border-[#2c313a]">
            LV {p.level}
          </span>
          <span className="hidden sm:inline text-[10px] font-mono-num text-[#8f96a0]">
            {moveKeysLabel} · {confirmKeyLabel}
          </span>
          {!isLevelUp && (
            <button
              onClick={() => onRerollShop(p.slot)}
              disabled={seeds < p.shopRerollCost}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                seeds >= p.shopRerollCost
                  ? 'bg-[#252a33] border-[#454d59] text-[#f3f2ee] hover:bg-[#313844] cursor-pointer'
                  : 'bg-[#17191d] border-[#292d35] text-[#5e6673] cursor-not-allowed'
              }`}
              style={{
                boxShadow: rerollFocused ? `0 0 0 2px ${p.color}` : undefined,
              }}
            >
              <RefreshCw size={13} />
              Reroll ({p.shopRerollCost})
            </button>
          )}
        </div>
      </div>

      {/* Necromancer Graveyard Mastery Sub-Bar (Dual 6-Level Summon Tracks + Family Lock) */}
      {charDef.isNecromancer && (() => {
        const skLv = p.skullMasteryLv ?? 1;
        const scLv = p.scytheMasteryLv ?? 1;
        const skSum = p.skullTierSum ?? 0;
        const scSum = p.scytheTierSum ?? 0;
        const skNext = getNecroNextThreshold(skLv);
        const scNext = getNecroNextThreshold(scLv);
        const skPct = skLv >= 6 ? 100 : Math.min(100, (skSum / Math.max(1, skNext)) * 100);
        const scPct = scLv >= 6 ? 100 : Math.min(100, (scSum / Math.max(1, scNext)) * 100);
        return (
          <div className="px-4 py-2 bg-[#1c2226] border-b border-[#2e3438] grid grid-cols-1 sm:grid-cols-[auto_1fr_1fr] gap-2.5 items-center text-[11px]">
            <div className="font-mono-num text-[#c9c2b2] flex items-center gap-2">
              <span className="font-bold text-[#3ee89b]">Souls {p.souls ?? 0}</span>
              <span className="text-[#69747a]">·</span>
              <span>
                Path:{' '}
                <strong className="text-[#f3f2ee]">
                  {p.necroFamily === 'skull'
                    ? 'Skull (Ghosts)'
                    : p.necroFamily === 'scythe'
                      ? 'Scythe (Skeletons)'
                      : 'Choose Skull or Scythe'}
                </strong>
              </span>
              <span className="text-[#69747a]">·</span>
              <span>Cap {p.necroSummonCap ?? 3}</span>
            </div>
            <div className={`flex flex-col gap-0.5 ${p.necroFamily === 'scythe' ? 'opacity-45' : ''}`}>
              <div className="flex items-center justify-between font-mono-num">
                <span className="text-[#9cf6d9] font-semibold truncate">
                  Skull · Lv {skLv} {getNecroGhostTitle(skLv)}
                </span>
                <span className="text-[#c9c2b2] shrink-0">
                  {skLv >= 6 ? `${skSum} MAX` : `${skSum}/${skNext}`} · {p.skullSummonCost ?? 4}S
                </span>
              </div>
              <div className="h-2 rounded-sm bg-[#121619] border border-[#2e3438] overflow-hidden grid grid-cols-6 gap-px p-px">
                {[1, 2, 3, 4, 5, 6].map((seg) => (
                  <div
                    key={seg}
                    className="h-full rounded-[1px]"
                    style={{
                      backgroundColor:
                        seg <= skLv
                          ? '#3ee89b'
                          : seg === skLv + 1 && skPct > 0
                            ? 'rgba(62,232,155,0.28)'
                            : '#1d2428',
                    }}
                  />
                ))}
              </div>
            </div>
            <div className={`flex flex-col gap-0.5 ${p.necroFamily === 'skull' ? 'opacity-45' : ''}`}>
              <div className="flex items-center justify-between font-mono-num">
                <span className="text-[#e6dfd1] font-semibold truncate">
                  Scythe · Lv {scLv} {getNecroSkeletonTitle(scLv)}
                </span>
                <span className="text-[#c9c2b2] shrink-0">
                  {scLv >= 6 ? `${scSum} MAX` : `${scSum}/${scNext}`} · {p.scytheSummonCost ?? 5}S
                </span>
              </div>
              <div className="h-2 rounded-sm bg-[#121619] border border-[#2e3438] overflow-hidden grid grid-cols-6 gap-px p-px">
                {[1, 2, 3, 4, 5, 6].map((seg) => (
                  <div
                    key={seg}
                    className="h-full rounded-[1px]"
                    style={{
                      backgroundColor:
                        seg <= scLv
                          ? '#c9c2b2'
                          : seg === scLv + 1 && scPct > 0
                            ? 'rgba(201,194,178,0.28)'
                            : '#1d2428',
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Main Content Area */}
      <div
        className={`flex-1 p-3 sm:p-4 gap-3.5 overflow-y-auto melon-scroll ${
          useWideSidebar ? 'grid grid-cols-1 lg:grid-cols-[1fr_340px] items-start' : 'flex flex-col'
        }`}
      >
        {/* Left/Top: Level-Up Cards OR Big Rarity-Colored Shop Cards */}
        <div className="flex flex-col gap-3 min-w-0">
          {isLevelUp ? (
            <>
              <div
                className={`flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border ${
                  isArchitect
                    ? 'bg-[#122630] border-[#47c8ff]/70'
                    : 'bg-[#302314] border-[#f5be41]/70'
                }`}
              >
                <div>
                  <div
                    className={`font-display font-bold text-xl flex items-center gap-2 ${
                      isArchitect ? 'text-[#8fe2ff]' : 'text-[#ffd873]'
                    }`}
                  >
                    {isArchitect && <Wrench size={18} />}
                    <span>
                      {isArchitect
                        ? `Mega-Turret Level Up! (${p.pendingLevelUps} remaining)`
                        : `Level Up! (${p.pendingLevelUps} remaining)`}
                    </span>
                  </div>
                  <div
                    className={`text-xs ${isArchitect ? 'text-[#bdeeff]' : 'text-[#e6cf99]'}`}
                  >
                    {isArchitect
                      ? 'The Grand Architect only upgrades the Mega-Turret. Pick a turret upgrade to enter the module shop.'
                      : 'Choose 1 stat upgrade to enter the shop — or click Start Wave above to keep it queued.'}
                  </div>
                </div>
                <button
                  onClick={() => onRerollLevelUp(p.slot)}
                  disabled={seeds < p.levelUpRerollCost}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                    seeds >= p.levelUpRerollCost
                      ? 'bg-[#252a33] border-[#f5be41]/60 text-[#fff3cf] hover:bg-[#333945] cursor-pointer'
                      : 'bg-[#1a1c20] border-[#2e323a] text-[#666e7a] cursor-not-allowed'
                  }`}
                  style={{
                    boxShadow: rerollFocused ? `0 0 0 2px ${p.color}` : undefined,
                  }}
                >
                  <RefreshCw size={12} />
                  Reroll ({p.levelUpRerollCost})
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {p.levelUpChoices.map((ch, idx) => {
                  const tc = TIER_COLORS[ch.tier];
                  const isFocused = cursorIdx === idx;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => onChooseLevelUp(p.slot, ch.id)}
                      className="rounded-xl border-2 text-left transition-all hover:scale-[1.015] active:scale-[0.99] cursor-pointer overflow-hidden shadow-lg"
                      style={{
                        backgroundColor: tc.cardBg,
                        borderColor: isFocused ? p.color : ch.isTurretUpgrade ? '#47c8ff' : tc.border,
                        boxShadow: isFocused ? `0 0 0 2px ${p.color}` : undefined,
                      }}
                    >
                      <div
                        className="px-3.5 py-1.5 flex items-center justify-between text-xs font-bold border-b border-white/15"
                        style={{ backgroundColor: tc.headerBg, color: tc.text }}
                      >
                        <span>{tc.label.toUpperCase()}</span>
                        <span className={ch.isTurretUpgrade ? 'text-[#8fe2ff]' : ''}>
                          {ch.isTurretUpgrade ? 'MEGA-TURRET UPGRADE' : 'STAT UPGRADE'}
                        </span>
                      </div>
                      <div className="p-4 flex items-center justify-between gap-3">
                        <span className="font-display font-bold text-xl text-white drop-shadow">
                          {ch.label}
                        </span>
                        <span className="font-mono-num font-bold text-2xl px-2.5 py-1 rounded-lg bg-black/32 text-white">
                          {ch.displayValue}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#a8b0bc]">
                <span className={`font-semibold ${realmTheme ? realmTheme.subText : ''}`}>
                  {realmTheme
                    ? realmTheme.subtitle
                    : isArchitect
                      ? 'Architect Custom Shop — Exclusive Mega-Turret Modules Only'
                      : charDef.maxWeapons === 0
                        ? `Items & Structures Only — ${charDef.name} cannot equip weapons`
                        : 'T1 Gray · T2 Light Blue · T3 Purple · T4 Red (Scaling Only)'}
                </span>
                  <span className="font-mono-num text-[#d5dce6]">
                    Bans: {p.bannedIds.length}/5
                  </span>
                {p.shopOffers.some((o) => o.locked && !o.purchased) && (
                  <span className="text-[#f5be41] font-semibold inline-flex items-center gap-1">
                    <Lock size={12} /> Locked offers carry over
                  </span>
                )}
              </div>

              {/* Giant Detailed Full-Rarity-Background Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {p.shopOffers.map((offer, offerIdx) => {
                  const isFocused = cursorIdx === offerIdx;
                  if (offer.purchased) {
                    return (
                      <div
                        key={offer.uid}
                        className="rounded-xl border-2 border-dashed border-white/12 bg-[#14161a]/70 p-6 flex flex-col items-center justify-center text-sm font-semibold text-[#606875] min-h-[210px]"
                      >
                        Purchased
                      </div>
                    );
                  }

                  const tc = TIER_COLORS[offer.tier];
                  const isW = offer.kind === 'weapon';
                  const isStruct = offer.kind === 'structure';
                  const isArchMod = offer.kind === 'architect_item';
                  const wDef = isW ? WEAPON_MAP[offer.refId as WeaponId] : null;
                  const sDef = isStruct ? STRUCTURE_MAP[offer.refId as StructureId] : null;
                  const aDef = isArchMod ? ARCHITECT_ITEM_MAP[offer.refId as ArchitectItemId] : null;
                  const itemDef = !isW && !isStruct && !isArchMod ? ITEM_MAP[offer.refId] : null;
                  const eff = wDef ? getEffectiveWeaponStats(wDef, offer.tier, p.stats) : null;
                  const canAutoMerge =
                    isW &&
                    p.weapons.some((w) => w.id === offer.refId && w.tier === offer.tier && w.tier < 4);
                  const necroFamilyBlocked =
                    Boolean(charDef.isNecromancer) &&
                    isW &&
                    Boolean(p.necroFamily) &&
                    ((p.necroFamily === 'skull' && offer.refId !== 'skull_of_the_undead') ||
                      (p.necroFamily === 'scythe' && offer.refId !== 'the_scythe'));
                  const blockedWeapon =
                    isW &&
                    (charDef.maxWeapons === 0 ||
                      necroFamilyBlocked ||
                      (charDef.onlyMelee && wDef?.kind !== 'melee') ||
                      (p.weapons.length >= charDef.maxWeapons && !canAutoMerge));
                  const blockedStruct = isStruct && totalStructures >= structureCap;
                  const canBuy = seeds >= offer.price && !blockedWeapon && !blockedStruct;
                  const t4Preview = itemDef?.tier === 4 ? getTier4LivePreview(itemDef, p, seeds) : null;
                  const archOwnedQty =
                    aDef && p.architectTurret ? p.architectTurret.items[aDef.id] ?? 0 : 0;
                  const structOwnedQty = sDef ? p.structures[sDef.id] ?? 0 : 0;

                  const kindLabel = wDef
                    ? `${wDef.kind === 'melee' ? 'Melee' : wDef.kind === 'engineering' ? 'Engineering' : 'Ranged'} Weapon`
                    : sDef
                      ? 'Structure'
                      : aDef
                        ? 'Turret Module'
                        : itemDef?.tier === 4
                          ? 'Scaling Item'
                          : 'Passive Item';

                  return (
                    <div
                      key={offer.uid}
                      className="rounded-xl border-2 flex flex-col justify-between overflow-hidden shadow-[0_10px_24px_rgba(0,0,0,0.38)]"
                      style={{
                        backgroundColor: tc.cardBg,
                        borderColor: isFocused
                          ? p.color
                          : offer.locked
                            ? '#f5be41'
                            : isArchMod
                              ? '#47c8ff'
                              : isStruct
                                ? '#f2b14b'
                                : tc.border,
                        boxShadow: isFocused
                          ? `0 0 0 2px ${p.color}`
                          : offer.locked
                            ? '0 0 0 2px rgba(245,190,65,0.45)'
                            : undefined,
                      }}
                    >
                      {/* Rarity Banner Header with Lock Toggle */}
                      <div
                        className="px-3 py-1.5 flex items-center justify-between gap-2 border-b border-white/15"
                        style={{ backgroundColor: tc.headerBg }}
                      >
                        <div className="flex items-center gap-2 text-[11px] font-bold tracking-wide uppercase min-w-0">
                          <span style={{ color: tc.text }}>{tc.label}</span>
                          <span className="text-white/30">·</span>
                          <span
                            className={`truncate ${
                              isArchMod
                                ? 'text-[#8fe2ff]'
                                : isStruct
                                  ? 'text-[#ffd07d]'
                                  : 'text-white/90'
                            }`}
                          >
                            {kindLabel}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleBan(p.slot, offer.uid);
                            }}
                            disabled={p.bannedIds.length >= 5}
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold border transition-colors shrink-0 ${
                              p.bannedIds.length >= 5
                                ? 'bg-black/20 border-white/10 text-white/30 cursor-not-allowed'
                                : 'bg-black/30 border-[#f46868]/45 text-[#ff9aa6] hover:bg-[#4f1724] cursor-pointer'
                            }`}
                            title={
                              p.bannedIds.length >= 5
                                ? 'All 5 bans used for this run'
                                : 'Ban this item/weapon for the rest of the run (5 max)'
                            }
                          >
                            <Ban size={10} />
                            Ban
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleLock(p.slot, offer.uid);
                            }}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold border transition-colors cursor-pointer shrink-0 ${
                              offer.locked
                                ? 'bg-[#f5be41] border-[#ffe399] text-[#1a1408]'
                                : 'bg-black/30 border-white/25 text-white hover:bg-black/45'
                            }`}
                            aria-pressed={offer.locked}
                            title={
                              offer.locked
                                ? 'Unlock item'
                                : 'Lock item to keep across rerolls & next wave'
                            }
                          >
                            {offer.locked ? <Lock size={11} /> : <Unlock size={11} />}
                            {offer.locked ? 'Locked' : 'Lock'}
                          </button>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-3.5 flex flex-col gap-2.5 flex-1">
                        <div className="flex items-start gap-3">
                          <div className="w-15 h-15 sm:w-16 sm:h-16 rounded-xl bg-black/38 border border-white/25 flex items-center justify-center shrink-0 shadow-inner">
                            {wDef ? (
                              <WeaponIcon id={wDef.id} tier={offer.tier} size={50} />
                            ) : sDef ? (
                              <StructureIcon id={sDef.id} size={46} />
                            ) : aDef ? (
                              <ArchitectItemIcon id={aDef.id} size={42} />
                            ) : itemDef ? (
                              <ItemIcon icon={itemDef.icon} color="#ffffff" size={34} />
                            ) : null}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="font-display font-bold text-lg sm:text-xl text-white leading-tight drop-shadow">
                              {wDef ? wDef.name : sDef ? sDef.name : aDef ? aDef.name : itemDef?.name}
                            </div>

                            {wDef ? (
                              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                {wDef.sets.map((sId) => {
                                  const sDefSet = WEAPON_SETS[sId];
                                  const ownedCount = setCounts.get(sId) ?? 0;
                                  return (
                                    <span
                                      key={sId}
                                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/38 border text-[10px] font-bold text-white"
                                      style={{ borderColor: sDefSet.color }}
                                      title={sDefSet.summary}
                                    >
                                      <span
                                        className="w-1.5 h-1.5 rounded-full"
                                        style={{ backgroundColor: sDefSet.color }}
                                      />
                                      {sDefSet.name}
                                      {ownedCount > 0 && (
                                        <span className="font-mono-num text-white/80">
                                          ({ownedCount})
                                        </span>
                                      )}
                                    </span>
                                  );
                                })}
                              </div>
                            ) : sDef ? (
                              <div className="mt-1 text-xs font-bold text-[#ffd07d]">
                                {sDef.shortDesc}
                                {structOwnedQty > 0 && (
                                  <span className="ml-2 font-mono-num text-white/85">
                                    (Owned: {structOwnedQty})
                                  </span>
                                )}
                              </div>
                            ) : aDef ? (
                              <div className="mt-1 text-xs font-bold text-[#8fe2ff]">
                                {aDef.shortDesc}
                                {archOwnedQty > 0 || aDef.maxCount ? (
                                  <span className="ml-2 font-mono-num text-white/85">
                                    (Installed: {archOwnedQty}{aDef.maxCount ? `/${aDef.maxCount}` : ''})
                                  </span>
                                ) : null}
                              </div>
                            ) : (
                              <div className="mt-1 text-xs font-bold text-[#ffe599]">
                                {itemDef?.shortDesc}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Detailed Stats Box */}
                        {wDef && eff ? (
                          <div className="flex flex-col gap-2">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-black/30 border border-white/15 rounded-lg p-2 text-[11px] font-mono-num">
                              <StatCell
                                label="Damage"
                                value={`${eff.dmg}`}
                                sub={`${Math.round(wDef.scalingRatio * 100)}% ${
                                  wDef.scalingStat === 'meleeDmg'
                                    ? 'Mel'
                                    : wDef.scalingStat === 'rangedDmg'
                                      ? 'Rng'
                                      : 'Elm'
                                }`}
                              />
                              <StatCell
                                label="Attack"
                                value={`${eff.cooldown.toFixed(2)}s`}
                                sub={`${(1 / eff.cooldown).toFixed(1)}/s`}
                              />
                              <StatCell
                                label="Range"
                                value={`${wDef.range}px`}
                                sub={`Crit ×${wDef.critMult}`}
                              />
                              <StatCell
                                label="Special"
                                value={
                                  wDef.summonKind
                                    ? wDef.summonKind === 'tesla_pylon'
                                      ? 'Pylon'
                                      : wDef.summonKind === 'drone'
                                        ? 'Drone'
                                        : 'Turret'
                                    : eff.chainCount > 0
                                      ? `${eff.chainCount} chain`
                                      : `${Math.round(wDef.knockback * (1 + p.stats.knockbackPct / 100))} kb`
                                }
                                sub={
                                  eff.pelletCount > 1
                                    ? `${eff.pelletCount}× shot`
                                    : eff.bounces > 0
                                      ? `${eff.bounces} bounce`
                                      : eff.pierce > 0
                                        ? `${eff.pierce} pierce`
                                        : eff.aoeRadius > 0
                                          ? `${eff.aoeRadius}px AoE`
                                          : eff.shockwaveRadius > 0
                                            ? `${eff.shockwaveRadius}px wave`
                                            : wDef.burnDuration
                                              ? 'Burns'
                                              : wDef.lifeDrain
                                                ? 'Drains'
                                                : wDef.beamInstant
                                                  ? 'Beam'
                                                  : 'Direct'
                                }
                              />
                            </div>

                            <div className="text-xs text-white/90 font-medium">
                              {wDef.shortDesc}
                              <span className="text-white/55"> · </span>
                              <span className="text-[#ffe599] font-mono-num">{eff.extraLabel}</span>
                            </div>

                            {/* Full Tier I → IV Upgrade Path Strip */}
                            <div className="grid grid-cols-4 gap-1">
                              {wDef.upgradePath.map((step, i) => {
                                const stepTier = (i + 1) as 1 | 2 | 3 | 4;
                                const isCurrent = stepTier === offer.tier;
                                const stc = TIER_COLORS[stepTier];
                                return (
                                  <div
                                    key={stepTier}
                                    className={`rounded px-1.5 py-1 text-[9px] font-mono-num leading-tight border ${
                                      isCurrent ? 'bg-black/58 font-bold' : 'bg-black/26 opacity-82'
                                    }`}
                                    style={{ borderColor: isCurrent ? '#f5be41' : stc.border }}
                                  >
                                    <div style={{ color: stc.text }} className="font-bold">
                                      T{stc.short}
                                      {isCurrent ? ' ★' : ''}
                                    </div>
                                    <div className="text-white">{step.damage}d</div>
                                    <div className="text-white/75">{step.cooldown}s</div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ) : sDef ? (
                          <div className="flex flex-col gap-2">
                            <p className="text-xs text-white/92 leading-relaxed bg-black/28 border border-white/15 rounded-lg p-2.5">
                              {sDef.detailDesc}
                            </p>
                            <div className="flex items-center justify-between text-[11px] font-mono-num text-[#ffd07d] bg-black/32 border border-[#f2b14b]/40 rounded-lg px-2.5 py-1.5">
                              <span>Deployed cap: {totalStructures}/{structureCap}</span>
                              <span>Cooldown: {sDef.cooldown}s</span>
                            </div>
                          </div>
                        ) : aDef ? (
                          <div className="flex flex-col gap-2">
                            <p className="text-xs text-white/92 leading-relaxed bg-black/28 border border-[#47c8ff]/35 rounded-lg p-2.5">
                              {aDef.detailDesc}
                            </p>
                            <div className="text-[11px] font-mono-num text-[#9be4ff] bg-black/35 border border-[#47c8ff]/40 rounded-lg px-2.5 py-1.5">
                              Applies directly to your Mega-Turret (permanent this run)
                            </div>
                          </div>
                        ) : itemDef ? (
                          <div className="flex flex-col gap-2">
                            <p className="text-xs text-white/92 leading-relaxed bg-black/26 border border-white/15 rounded-lg p-2.5">
                              {itemDef.detailDesc}
                            </p>
                            {t4Preview && (
                              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/48 border border-[#ffe082]/70 text-xs font-mono-num font-bold text-[#ffe599]">
                                <Sparkles size={13} className="shrink-0" />
                                <span>{t4Preview}</span>
                              </div>
                            )}
                          </div>
                        ) : null}
                      </div>

                      {/* Footer Buy Button */}
                      <div className="px-3.5 pb-3.5">
                        <button
                          type="button"
                          onClick={() => onBuy(p.slot, offer.uid)}
                          disabled={!canBuy}
                          className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-display font-bold transition-colors ${
                            canBuy
                              ? canAutoMerge && p.weapons.length >= charDef.maxWeapons
                                ? 'bg-[#f5be41] hover:bg-[#ffd06b] text-[#1c1406] cursor-pointer shadow'
                                : 'bg-[#7ce85b] hover:bg-[#91f573] text-[#0e1a0c] cursor-pointer shadow'
                              : 'bg-black/38 border border-white/15 text-white/45 cursor-not-allowed'
                          }`}
                        >
                          <Sprout size={15} />
                          <span className="font-mono-num">{offer.price}</span>
                          <span>
                            {blockedStruct
                              ? `Structure Cap (${structureCap}) Reached`
                              : blockedWeapon
                                ? charDef.maxWeapons === 0
                                  ? 'No Weapons Allowed'
                                  : charDef.onlyMelee && wDef?.kind !== 'melee'
                                    ? 'Melee Only'
                                    : 'Weapon Slots Full'
                                : canAutoMerge && p.weapons.length >= charDef.maxWeapons
                                  ? 'Buy & Auto-Merge'
                                  : canAutoMerge
                                    ? 'Buy & Merge'
                                    : isArchMod
                                      ? 'Install Module'
                                      : isStruct
                                        ? 'Deploy Structure'
                                        : 'Buy'}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Right/Bottom Sidebar */}
        <div className="flex flex-col gap-3 min-w-0">
          {/* Bespoke Mega-Turret Status Panel (Grand Architect ONLY) */}
          {isArchitect && p.architectTurret && (
            <div className="bg-gradient-to-b from-[#0e222c] to-[#12161c] border-2 border-[#47c8ff]/70 rounded-xl p-3.5 shadow-lg">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#47c8ff]/25">
                <div className="flex items-center gap-2">
                  <Cpu size={16} className="text-[#8fe2ff]" />
                  <span className="font-display font-bold text-base text-[#f3f2ee]">
                    Mega-Turret
                  </span>
                </div>
                <span
                  className="text-[11px] font-mono-num font-bold px-2 py-0.5 rounded border"
                  style={{
                    color: TIER_COLORS[p.architectTurret.tier].text,
                    borderColor: TIER_COLORS[p.architectTurret.tier].border,
                    backgroundColor: TIER_COLORS[p.architectTurret.tier].headerBg,
                  }}
                >
                  Lv {p.architectTurret.level} · Tier {TIER_COLORS[p.architectTurret.tier].short}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 mt-2.5 text-[11px] font-mono-num">
                <StatMini label="Turret Dmg" value={`${p.architectTurret.damage}`} accent="#8fe2ff" />
                <StatMini
                  label="Fire Rate"
                  value={`+${p.architectTurret.fireRatePct}%`}
                  accent="#7ce85b"
                />
                <StatMini label="Range" value={`${p.architectTurret.range}px`} />
                <StatMini label="Crit" value={`${p.architectTurret.critChance}%`} accent="#ffd166" />
                <StatMini label="Multi-Shot" value={`${p.architectTurret.multiShot}×`} />
                <StatMini label="Pierce" value={`${p.architectTurret.pierce}`} />
                <StatMini label="AoE Blast" value={`${p.architectTurret.aoeRadius}px`} />
                <StatMini label="Chain Arcs" value={`${p.architectTurret.chainArcs}`} accent="#66d4ff" />
                <StatMini
                  label="Frost Slow"
                  value={`${Math.round(p.architectTurret.frostSlow * 100)}%`}
                  accent="#9ee6ff"
                />
                <StatMini
                  label="Repair Aura"
                  value={`${p.architectTurret.repairPulse.toFixed(1)}/s`}
                  accent="#7ce85b"
                />
                <StatMini
                  label="Vamp Heal"
                  value={`${p.architectTurret.vampireHeal.toFixed(1)}`}
                  accent="#ff738a"
                />
                <StatMini
                  label="Hull Shield"
                  value={`${p.architectTurret.hullShield}`}
                  accent="#b7d8ff"
                />
              </div>

              <div className="mt-2.5 pt-2 border-t border-white/10 text-[11px] font-mono-num flex items-center justify-between text-[#9be4ff]">
                <span>
                  Mortar Pod: {p.architectTurret.mortarCooldown > 0 ? 'ACTIVE' : 'Not installed'}
                </span>
                <span>
                  {Object.values(p.architectTurret.items).reduce((a, b) => a + b, 0)} modules
                </span>
              </div>

              {Object.entries(p.architectTurret.items).filter(([, q]) => q > 0).length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {Object.entries(p.architectTurret.items)
                    .filter(([, q]) => q > 0)
                    .map(([id, qty]) => {
                      const def = ARCHITECT_ITEM_MAP[id as ArchitectItemId];
                      if (!def) return null;
                      return (
                        <div
                          key={id}
                          className="inline-flex items-center gap-1 px-1.5 py-1 rounded-md bg-black/40 border border-[#47c8ff]/45 text-[10px] font-bold text-white"
                          title={`${def.name}: ${def.detailDesc}`}
                        >
                          <ArchitectItemIcon id={def.id} size={14} />
                          <span className="font-mono-num">×{qty}</span>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}

          {/* Active Weapon Set Synergies (11 classes) */}
          {!isArchitect && (
            <div className="bg-[#121418] border border-[#2c313a] rounded-xl p-3">
              <div className="flex items-center justify-between text-xs font-bold text-[#e6eaf0] mb-2">
                <span>Weapon Class Synergies</span>
                <span className="text-[10px] font-normal text-[#8f96a0]">11 classes · 2+ matching</span>
              </div>
              {p.activeSets.length > 0 ? (
                <div className="flex flex-col gap-1.5">
                  {p.activeSets.map((sb) => (
                    <div
                      key={sb.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#1b1f26] border text-xs"
                      style={{ borderColor: sb.color }}
                    >
                      <span className="font-bold flex items-center gap-1.5 text-white">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: sb.color }}
                        />
                        {sb.name} ({sb.count})
                      </span>
                      <span
                        className="font-mono-num text-[11px] font-semibold"
                        style={{ color: sb.color }}
                      >
                        {sb.bonusText}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-[11px] text-[#8f96a0] leading-snug">
                  Equip 2+ matching weapons: Melon, Seed, Splash, Blade, Heavy, Frost, Engineering,
                  Arcane, Mechanical, Fire, Shadow, or ???.
                </div>
              )}
            </div>
          )}

          {/* Equipped Weapons Ring */}
          {!isArchitect && charDef.maxWeapons > 0 && (
            <div className="bg-[#121418] border border-[#2c313a] rounded-xl p-3">
              <div className="text-xs font-bold text-[#e6eaf0] mb-2">
                Weapons (<span className="font-mono-num">{p.weapons.length}/{charDef.maxWeapons}</span>)
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {p.weapons.map((w) => {
                  const def = WEAPON_MAP[w.id];
                  const tc = TIER_COLORS[w.tier];
                  const canMerge =
                    w.tier < 4 && (mergeCounts.get(`${w.id}_${w.tier}`) ?? 0) >= 2;
                  const sellVal = getWeaponSellValue(def, w.tier);
                  return (
                    <div
                      key={w.uid}
                      className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg border"
                      style={{
                        backgroundColor: tc.headerBg,
                        borderColor: canMerge ? '#f5be41' : tc.border,
                      }}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <WeaponIcon id={w.id} tier={w.tier} size={26} />
                        <div className="min-w-0 leading-tight">
                          <div className="text-[11px] font-bold text-white truncate">
                            {def.name}
                          </div>
                          <div className="text-[10px] font-mono-num" style={{ color: tc.text }}>
                            Tier {tc.short}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {canMerge && (
                          <button
                            onClick={() => onCombine(p.slot, w.uid)}
                            className="p-1 rounded bg-[#f5be41] text-[#1a1408] cursor-pointer"
                            title="Merge two matching weapons"
                          >
                            <Merge size={12} />
                          </button>
                        )}
                        {p.weapons.length > 1 && (
                          <button
                            onClick={() => onSell(p.slot, w.uid)}
                            className="p-1 rounded bg-black/40 text-[#ff8796] hover:bg-black/60 cursor-pointer"
                            title={`Sell for ${sellVal} seeds`}
                          >
                            <Trash2 size={11} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Deployed Structures */}
          {ownedStructures.length > 0 && (
            <div className="bg-[#121418] border border-[#3a3220] rounded-xl p-3">
              <div className="flex items-center justify-between text-xs font-bold text-[#ffd07d] mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <Shield size={13} /> Deployed Structures
                </span>
                <span className="font-mono-num">
                  {totalStructures}/{structureCap}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ownedStructures.map(([id, qty]) => {
                  const st = STRUCTURE_MAP[id as StructureId];
                  if (!st) return null;
                  return (
                    <div
                      key={id}
                      className="inline-flex items-center gap-1 px-1.5 py-1 rounded-md bg-[#261f12] border border-[#f2b14b]/55 text-[10px] font-bold text-[#ffe6b3]"
                      title={`${st.name}: ${st.detailDesc}`}
                    >
                      <StructureIcon id={st.id} size={16} />
                      <span className="font-mono-num">×{qty}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Owned Items Compact Summary */}
          {ownedItems.length > 0 && (
            <div className="bg-[#121418] border border-[#2c313a] rounded-xl p-3">
              <div className="text-xs font-bold text-[#e6eaf0] mb-2">
                Items (
                <span className="font-mono-num">
                  {ownedItems.reduce((a, [, q]) => a + q, 0)}
                </span>
                )
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ownedItems.map(([id, qty]) => {
                  const it = ITEM_MAP[id];
                  if (!it) return null;
                  const tc = TIER_COLORS[it.tier];
                  return (
                    <div
                      key={id}
                      className="inline-flex items-center gap-1 px-1.5 py-1 rounded-md border text-[10px] font-bold text-white"
                      style={{ backgroundColor: tc.cardBg, borderColor: tc.border }}
                      title={`${it.name}: ${it.detailDesc}`}
                    >
                      <ItemIcon icon={it.icon} color="#ffffff" size={12} />
                      <span className="font-mono-num">×{qty}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Expanded Key Stats with Rich Hover Explanations */}
          <div className="bg-[#121418] border border-[#2c313a] rounded-xl p-3">
            <div className="flex items-center justify-between text-xs font-bold text-[#e6eaf0] mb-2">
              <span>Stats</span>
              <span className="text-[10px] font-normal text-[#8f96a0]">Hover any stat to explain</span>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] font-mono-num">
              <StatMini label="Max HP" value={`${p.maxHp}`} accent="#ff7d8d" tooltipKey="maxHp" />
              <StatMini label="Armor" value={`${p.stats.armor}`} accent="#8fd3ff" tooltipKey="armor" />
              <StatMini
                label="Dmg %"
                value={`${p.stats.damagePct >= 0 ? '+' : ''}${p.stats.damagePct}%`}
                tooltipKey="damagePct"
              />
              <StatMini
                label="Atk Spd"
                value={`${p.stats.attackSpeedPct >= 0 ? '+' : ''}${p.stats.attackSpeedPct}%`}
                tooltipKey="attackSpeedPct"
              />
              <StatMini label="Crit" value={`${p.stats.critChance}%`} accent="#ffd166" tooltipKey="critChance" />
              <StatMini
                label="Speed"
                value={`${p.stats.moveSpeedPct >= 0 ? '+' : ''}${p.stats.moveSpeedPct}%`}
                tooltipKey="moveSpeedPct"
              />
              <StatMini label="Melee" value={`${p.stats.meleeDmg}`} tooltipKey="meleeDmg" />
              <StatMini label="Ranged" value={`${p.stats.rangedDmg}`} tooltipKey="rangedDmg" />
              <StatMini label="Elem" value={`${p.stats.elementalDmg}`} accent="#66d4ff" tooltipKey="elementalDmg" />
              <StatMini label="AoE" value={`+${p.stats.aoeBonusPct}%`} accent="#9ee6ff" tooltipKey="aoeBonusPct" />
              <StatMini label="Regen" value={`${p.stats.hpRegen}/s`} accent="#7ce85b" tooltipKey="hpRegen" />
              <StatMini label="LifeStl" value={`${p.stats.lifeSteal}%`} accent="#ff738a" tooltipKey="lifeSteal" />
              <StatMini label="Luck" value={`${p.stats.luck}%`} accent="#c385ff" tooltipKey="luck" />
              <StatMini label="Harvest" value={`${p.stats.harvest}`} accent="#f5be41" tooltipKey="harvest" />
              <StatMini label="Dodge" value={`${p.stats.dodge}%`} accent="#9be4ff" tooltipKey="dodge" />
              <StatMini label="Thorns" value={`${p.stats.thorns}`} accent="#ff9e66" tooltipKey="thorns" />
              <StatMini
                label="Dash CD"
                value={`${p.stats.dashCooldownPct >= 0 ? '+' : ''}${p.stats.dashCooldownPct}%`}
                accent="#7ce85b"
                tooltipKey="dashCooldownPct"
              />
              <StatMini
                label="Healing"
                value={`${p.stats.healingBonusPct >= 0 ? '+' : ''}${p.stats.healingBonusPct}%`}
                accent="#7cf5a2"
                tooltipKey="healingBonusPct"
              />
              <StatMini label="Curse" value={`${p.stats.curse}`} accent="#d58cff" tooltipKey="curse" />
              <StatMini label="Shield" value={`${p.shieldHp}`} accent="#b7d8ff" tooltipKey="shield" />
              {charDef.isTrickster && (
                <StatMini label="Confusion" value={`${p.stats.confusion}%`} accent="#f472b6" tooltipKey="confusion" />
              )}
              {(charDef.id === 'necromancer' || p.stats.soulbound > 0) && (
                <StatMini label="Soulbound" value={`${p.stats.soulbound}`} accent="#3ee89b" tooltipKey="soulbound" />
              )}
              {(charDef.id === 'astra_scribe' || p.stats.starlight > 0) && (
                <StatMini label="Starlight" value={`${p.stats.starlight}`} accent="#7dd3fc" tooltipKey="starlight" />
              )}
              {(charDef.id === 'cinder_smith' || p.stats.temper > 0) && (
                <StatMini label="Temper" value={`${p.stats.temper}`} accent="#f97316" tooltipKey="temper" />
              )}
              {(charDef.id === 'myco_brewer' || p.stats.mycelium > 0) && (
                <StatMini label="Mycelium" value={`${p.stats.mycelium}`} accent="#2dd4bf" tooltipKey="mycelium" />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCell({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="min-w-0">
      <div className="text-[9px] text-white/65 uppercase tracking-wide">{label}</div>
      <div className="text-sm font-bold text-white leading-tight">{value}</div>
      <div className="text-[9px] text-[#ffe599] truncate">{sub}</div>
    </div>
  );
}

function StatMini({
  label,
  value,
  accent,
  tooltipKey,
}: {
  label: string;
  value: string;
  accent?: string;
  tooltipKey?: string;
}) {
  const tip = tooltipKey ? STAT_TOOLTIPS[tooltipKey] : undefined;
  return (
    <div
      className={`relative group flex items-center justify-between gap-1 text-[#9ea5b0] rounded px-1 -mx-1 transition-colors ${
        tip ? 'hover:bg-white/6 cursor-help' : ''
      }`}
    >
      <span className={tip ? 'underline decoration-dotted decoration-white/25 underline-offset-2' : ''}>
        {label}
      </span>
      <span className="font-bold" style={{ color: accent ?? '#e9ecf0' }}>
        {value}
      </span>
      {tip && (
        <div
          role="tooltip"
          className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-100 absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 w-52 z-50 rounded-lg bg-[#0d1014] border border-[#f5be41]/60 p-2 shadow-2xl text-left font-sans"
        >
          <div className="text-[11px] font-bold text-[#ffe082] leading-tight">{tip.title}</div>
          <div className="text-[10px] text-[#d5dce6] leading-snug mt-0.5">{tip.desc}</div>
        </div>
      )}
    </div>
  );
}
