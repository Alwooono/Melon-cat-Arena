import { useEffect, useRef, useState } from 'react';
import { Award, HardDrive, Lock, Music, Music2, Play, RotateCcw, Users, Volume2, VolumeX, Wrench, X } from 'lucide-react';
import {
  BLOB_MADNESS_WAVES,
  BOSS_RUSH_WAVES,
  GRAVEYARD_WAVES,
  GYM_WAVES,
  JUNKYARD_WAVES,
  MIRROR_ARENA_WAVES,
  ARENA_CONFIGS,
  BASE_STARTING_HP,
  CHARACTER_MAP,
  CHARACTERS,
  DANGER_LEVELS,
  DANGER_MAP,
  GLOBAL_PLAYER_DMG_MULT,
  HP_MOD_SCALE,
  LUCK_MOD_SCALE,
  STARTER_CHARACTERS,
  WEAPON_MAP,
  computePlayerStats,
  getPlayerBinding,
} from '../game/data';
import { WIN_BADGE_META, getUnlockProgressText, isBossRushUnlocked } from '../game/storage';
import {
  CharacterId,
  DangerLevel,
  GameMode,
  LobbyConfig,
  PlayerSlotIndex,
  SaveData,
  SaveSlotIndex,
  SaveSlotSummary,
  VsMatchFormat,
  WeaponId,
} from '../game/types';
import { MelonPortrait } from './MelonPortrait';
import { WeaponIcon } from './WeaponIcon';

interface TitleScreenProps {
  lobby: LobbyConfig;
  save: SaveData;
  activeSaveSlot: SaveSlotIndex;
  saveSlotSummaries: [SaveSlotSummary, SaveSlotSummary, SaveSlotSummary];
  onSwitchSaveSlot: (slot: SaveSlotIndex) => void;
  onSetPlayerCount: (count: 1 | 2 | 3 | 4) => void;
  onSetDanger: (danger: DangerLevel) => void;
  onSetMode: (mode: GameMode) => void;
  onSetVsFormat: (format: VsMatchFormat) => void;
  onSetVsCustomTeam: (slot: PlayerSlotIndex, team: 0 | 1) => void;
  onResumeRun: () => void;
  onSetSlotCharacter: (slot: PlayerSlotIndex, charId: CharacterId) => void;
  onSetSlotWeapon: (slot: PlayerSlotIndex, weaponId: WeaponId) => void;
  onStart: () => void;
  onToggleMusicMute: () => void;
  onToggleSfxMute: () => void;
  onResetProgress: () => void;
}

export function TitleScreen({
  lobby,
  save,
  activeSaveSlot,
  saveSlotSummaries,
  onSwitchSaveSlot,
  onSetPlayerCount,
  onSetDanger,
  onSetMode,
  onSetVsFormat,
  onSetVsCustomTeam,
  onResumeRun,
  onSetSlotCharacter,
  onSetSlotWeapon,
  onStart,
  onToggleMusicMute,
  onToggleSfxMute,
  onResetProgress,
}: TitleScreenProps) {
  const [activeSlot, setActiveSlot] = useState<PlayerSlotIndex>(0);
  const [hoveredCharId, setHoveredCharId] = useState<CharacterId | null>(null);
  const [hoveredDanger, setHoveredDanger] = useState<DangerLevel | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  const [slotLocked, setSlotLocked] = useState<[boolean, boolean, boolean, boolean]>([false, false, false, false]);
  const [slotCursors, setSlotCursors] = useState<[number, number, number, number]>(() => [
    Math.max(0, CHARACTERS.findIndex((c) => c.id === lobby.slots[0].characterId)),
    Math.max(0, CHARACTERS.findIndex((c) => c.id === lobby.slots[1].characterId)),
    Math.max(0, CHARACTERS.findIndex((c) => c.id === lobby.slots[2].characterId)),
    Math.max(0, CHARACTERS.findIndex((c) => c.id === lobby.slots[3].characterId)),
  ]);
  const slotCursorsRef = useRef<[number, number, number, number]>(slotCursors);
  slotCursorsRef.current = slotCursors;
  const charGridRef = useRef<HTMLDivElement | null>(null);

  const bossRushUnlocked = isBossRushUnlocked(save);

  useEffect(() => {
    setSlotLocked([false, false, false, false]);
  }, [lobby.playerCount, lobby.mode]);

  // Keep cursor index synced whenever a player's character changes via click/lobby reset
  useEffect(() => {
    const synced: [number, number, number, number] = [
      Math.max(0, CHARACTERS.findIndex((c) => c.id === lobby.slots[0].characterId)),
      Math.max(0, CHARACTERS.findIndex((c) => c.id === lobby.slots[1].characterId)),
      Math.max(0, CHARACTERS.findIndex((c) => c.id === lobby.slots[2].characterId)),
      Math.max(0, CHARACTERS.findIndex((c) => c.id === lobby.slots[3].characterId)),
    ];
    slotCursorsRef.current = synced;
    setSlotCursors(synced);
  }, [
    lobby.slots[0].characterId,
    lobby.slots[1].characterId,
    lobby.slots[2].characterId,
    lobby.slots[3].characterId,
  ]);

  // Auto-start as soon as ALL players lock in during multiplayer (2-4P)!
  useEffect(() => {
    if (lobby.playerCount < 2) return;
    const allLocked = Array.from({ length: lobby.playerCount }).every((_, i) => slotLocked[i]);
    if (!allLocked) return;
    const t = window.setTimeout(() => {
      onStart();
    }, 180);
    return () => window.clearTimeout(t);
  }, [slotLocked, lobby.playerCount, onStart]);

  // Simultaneous per-player keyboard navigation + Dash-key lock-in (works reliably in 1P–4P!)
  useEffect(() => {
    if (showCredits || confirmReset) return;
    const total = CHARACTERS.length;
    const getCols = () => {
      const el = charGridRef.current;
      if (!el) return 12;
      const gtc = window.getComputedStyle(el).gridTemplateColumns;
      const n = gtc && gtc !== 'none' ? gtc.split(' ').filter(Boolean).length : 12;
      return Math.max(1, n);
    };
    const moveSlot = (slot: PlayerSlotIndex, delta: number) => {
      if (slotLocked[slot]) return;
      const nextIdx = (slotCursorsRef.current[slot] + delta + total) % total;
      const updated: [number, number, number, number] = [...slotCursorsRef.current];
      updated[slot] = nextIdx;
      slotCursorsRef.current = updated;
      setSlotCursors(updated);
      setActiveSlot(slot);
      const targetChar = CHARACTERS[nextIdx];
      if (targetChar && save.unlockedCharacters.includes(targetChar.id)) {
        onSetSlotCharacter(slot, targetChar.id);
      }
    };
    const toggleLock = (slot: PlayerSlotIndex) => {
      const idx = slotCursorsRef.current[slot];
      const charId = CHARACTERS[idx]?.id ?? lobby.slots[slot].characterId;
      if (!save.unlockedCharacters.includes(charId)) return;
      onSetSlotCharacter(slot, charId);
      setSlotLocked((prev) => {
        const next: [boolean, boolean, boolean, boolean] = [...prev];
        next[slot] = !next[slot];
        return next;
      });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const code = e.code;
      if (code.startsWith('Arrow')) e.preventDefault();
      const cols = getCols();
      // P1: WASD + L-Shift
      if (code === 'KeyA') moveSlot(0, -1);
      else if (code === 'KeyD') moveSlot(0, 1);
      else if (code === 'KeyW') moveSlot(0, -cols);
      else if (code === 'KeyS') moveSlot(0, cols);
      else if (code === 'ShiftLeft') toggleLock(0);
      // 1P convenience: arrows also move P1!
      if (lobby.playerCount === 1) {
        if (code === 'ArrowLeft') moveSlot(0, -1);
        else if (code === 'ArrowRight') moveSlot(0, 1);
        else if (code === 'ArrowUp') moveSlot(0, -cols);
        else if (code === 'ArrowDown') moveSlot(0, cols);
      } else if (lobby.playerCount === 2) {
        // P2: Arrows + R-Shift
        if (code === 'ArrowLeft') moveSlot(1, -1);
        else if (code === 'ArrowRight') moveSlot(1, 1);
        else if (code === 'ArrowUp') moveSlot(1, -cols);
        else if (code === 'ArrowDown') moveSlot(1, cols);
        else if (code === 'ShiftRight') toggleLock(1);
      } else if (lobby.playerCount === 3) {
        // P2: TFGH + R | P3: Arrows + R-Shift
        if (code === 'KeyF') moveSlot(1, -1);
        else if (code === 'KeyH') moveSlot(1, 1);
        else if (code === 'KeyT') moveSlot(1, -cols);
        else if (code === 'KeyG') moveSlot(1, cols);
        else if (code === 'KeyR') toggleLock(1);
        if (code === 'ArrowLeft') moveSlot(2, -1);
        else if (code === 'ArrowRight') moveSlot(2, 1);
        else if (code === 'ArrowUp') moveSlot(2, -cols);
        else if (code === 'ArrowDown') moveSlot(2, cols);
        else if (code === 'ShiftRight') toggleLock(2);
      } else if (lobby.playerCount === 4) {
        // P2: TFGH + R | P3: IJKL + U | P4: Arrows + R-Shift
        if (code === 'KeyF') moveSlot(1, -1);
        else if (code === 'KeyH') moveSlot(1, 1);
        else if (code === 'KeyT') moveSlot(1, -cols);
        else if (code === 'KeyG') moveSlot(1, cols);
        else if (code === 'KeyR') toggleLock(1);
        if (code === 'KeyJ') moveSlot(2, -1);
        else if (code === 'KeyL') moveSlot(2, 1);
        else if (code === 'KeyI') moveSlot(2, -cols);
        else if (code === 'KeyK') moveSlot(2, cols);
        else if (code === 'KeyU') toggleLock(2);
        if (code === 'ArrowLeft') moveSlot(3, -1);
        else if (code === 'ArrowRight') moveSlot(3, 1);
        else if (code === 'ArrowUp') moveSlot(3, -cols);
        else if (code === 'ArrowDown') moveSlot(3, cols);
        else if (code === 'ShiftRight') toggleLock(3);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showCredits, confirmReset, lobby.playerCount, lobby.slots, slotLocked, save.unlockedCharacters, onSetSlotCharacter]);

  useEffect(() => {
    if (!showCredits) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowCredits(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showCredits]);

  const safeActiveSlot = (activeSlot < lobby.playerCount ? activeSlot : 0) as PlayerSlotIndex;
  const inspectedCharId = hoveredCharId ?? lobby.slots[safeActiveSlot].characterId;
  const inspectedChar = CHARACTER_MAP[inspectedCharId];
  const inspectedUnlocked = save.unlockedCharacters.includes(inspectedCharId);
  const activeDanger = DANGER_MAP[hoveredDanger ?? lobby.danger];
  const p1Char = CHARACTER_MAP[lobby.slots[0].characterId];
  const activeArena =
    lobby.mode === 'mirror_arena'
      ? ARENA_CONFIGS.mirror_maze
      : lobby.mode === 'junkyard'
        ? ARENA_CONFIGS.junkyard
        : lobby.mode === 'gym'
          ? ARENA_CONFIGS.gym
          : lobby.mode === 'graveyard'
            ? ARENA_CONFIGS.graveyard
            : lobby.mode === 'vs'
              ? ARENA_CONFIGS.colosseum
              : lobby.mode === 'boss_rush'
                ? ARENA_CONFIGS.boss_rush
                : ARENA_CONFIGS[p1Char.arenaShape ?? 'standard'];
  const stackedArenaScale = Math.max(
    0.62,
    Math.min(
      1.68,
      Array.from({ length: lobby.playerCount }).reduce<number>(
        (acc, _, idx) => acc * (CHARACTER_MAP[lobby.slots[idx].characterId].arenaScaleMod ?? 1),
        1
      )
    )
  );

  const handleConfirmReset = () => {
    onResetProgress();
    setConfirmReset(false);
    setActiveSlot(0);
    setHoveredCharId(null);
  };

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-2.5 sm:p-4 bg-[#101216]/94 backdrop-blur-[2px] overflow-y-auto melon-scroll">
      <div className="w-full max-w-[1380px] mx-auto flex flex-col gap-3 my-auto">
        {/* Top Brotato-style Lobby Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 bg-gradient-to-b from-[#1e2228] to-[#171a1f] border border-[#3a404a] rounded-xl px-4 py-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-3">
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#f3f2ee] tracking-tight whitespace-nowrap">
              Melon Cat <span className="text-[#7ce85b]">Arena</span>
            </h1>
            <span className="text-[11px] sm:text-xs text-[#9aa1ad] font-mono-num">
              {save.unlockedCharacters.length}/{CHARACTERS.length} cats
              <span className="mx-1.5 text-white/20">·</span>
              {save.totalKills} kills
              <span className="mx-1.5 text-white/20">·</span>
              D0–D{save.maxDangerUnlocked}
              <span className="mx-1.5 text-white/20 hidden lg:inline">·</span>
              <span className="hidden lg:inline text-[#c9d0da]">
                HP {BASE_STARTING_HP} · HP mods -{Math.round((1 - HP_MOD_SCALE) * 100)}% · Dmg{' '}
                {GLOBAL_PLAYER_DMG_MULT >= 1
                  ? `+${Math.round((GLOBAL_PLAYER_DMG_MULT - 1) * 100)}%`
                  : `-${Math.round((1 - GLOBAL_PLAYER_DMG_MULT) * 100)}%`}{' '}
                · Luck -{Math.round((1 - LUCK_MOD_SCALE) * 100)}%
              </span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 1–4 Player Picker */}
            <div className="flex items-center gap-0.5 p-1 bg-[#111317] border border-[#2f343d] rounded-lg">
              <Users size={13} className="text-[#8f96a0] mx-1.5" />
              {([1, 2, 3, 4] as const).map((n) => (
                <button
                  key={n}
                  onClick={() => {
                    onSetPlayerCount(n);
                    if (activeSlot >= n) setActiveSlot((n - 1) as PlayerSlotIndex);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono-num font-bold transition-colors cursor-pointer ${
                    lobby.playerCount === n
                      ? 'bg-[#7ce85b] text-[#111511]'
                      : 'text-[#9ea5b0] hover:text-white'
                  }`}
                >
                  {n}P
                </button>
              ))}
            </div>

            {/* Danger 0–5 Selector + Always-Unlocked Blob Madness Toggle */}
            <div className="flex items-center gap-0.5 p-1 bg-[#111317] border border-[#2f343d] rounded-lg">
              {DANGER_LEVELS.map((d) => {
                const locked = d.level > save.maxDangerUnlocked;
                const active = lobby.mode === 'standard' && lobby.danger === d.level;
                return (
                  <button
                    key={d.level}
                    onClick={() => {
                      if (!locked) {
                        onSetMode('standard');
                        onSetDanger(d.level);
                      }
                    }}
                    onMouseEnter={() => setHoveredDanger(d.level)}
                    onMouseLeave={() => setHoveredDanger(null)}
                    disabled={locked}
                    className={`px-2 py-1 rounded-md text-xs font-mono-num font-bold transition-colors ${
                      active
                        ? 'bg-[#f46868] text-white cursor-pointer'
                        : locked
                          ? 'text-[#555b65] cursor-not-allowed'
                          : 'text-[#a8afb9] hover:text-white cursor-pointer'
                    }`}
                    title={locked ? `Win Wave 20 on ${DANGER_MAP[(d.level - 1) as DangerLevel]?.name ?? `D${d.level - 1}`} to unlock` : `${d.name} — ${d.ruleTitle}: ${d.ruleDesc}`}
                  >
                    {locked ? <Lock size={10} className="inline -mt-0.5 mr-0.5" /> : null}D{d.level} {d.shortName}
                  </button>
                );
              })}
              <span className="w-px h-4 bg-white/15 mx-0.5" aria-hidden="true" />
              <button
                onClick={() => onSetMode('blob_madness')}
                className={`px-2.5 py-1 rounded-md text-xs font-display font-bold transition-all cursor-pointer whitespace-nowrap ${
                  lobby.mode === 'blob_madness'
                    ? 'bg-[#ff6eb8] text-[#260718] shadow-[0_0_12px_rgba(255,110,184,0.5)]'
                    : 'text-[#ff9ed0] hover:bg-[#ff6eb8]/18 hover:text-[#ffd1ea]'
                }`}
                title="Always unlocked special level: 10 waves of Blobfish enemies in a pink arena. Beat Wave 10 to unlock Blobit!"
              >
                Blob Madness{save.blobMadnessCleared ? ' ★' : ''}
              </button>
              <button
                onClick={() => onSetMode('mirror_arena')}
                className={`px-2.5 py-1 rounded-md text-xs font-display font-bold transition-all cursor-pointer whitespace-nowrap ${
                  lobby.mode === 'mirror_arena'
                    ? 'bg-[#73e2ff] text-[#092030] shadow-[0_0_12px_rgba(115,226,255,0.5)]'
                    : 'text-[#9cf2ff] hover:bg-[#73e2ff]/18 hover:text-[#e6fcff]'
                }`}
                title="Always unlocked special level: 10 waves of Glass enemies inside a confusing mirror maze. Beat Wave 10 to unlock Phantasm!"
              >
                Mirror Arena{save.mirrorArenaCleared ? ' ★' : ''}
              </button>
              <button
                onClick={() => onSetMode('junkyard')}
                className={`px-2.5 py-1 rounded-md text-xs font-display font-bold transition-all cursor-pointer whitespace-nowrap ${
                  lobby.mode === 'junkyard'
                    ? 'bg-[#f5be41] text-[#241806] shadow-[0_0_12px_rgba(245,190,65,0.5)]'
                    : 'text-[#ffd873] hover:bg-[#f5be41]/18 hover:text-[#fff0bd]'
                }`}
                title="Always unlocked special level: 10 waves of Gear & Electronic enemies. Beat The Old Mech to unlock The New Mech!"
              >
                The Junkyard{save.junkyardCleared ? ' ★' : ''}
              </button>
              <button
                onClick={() => onSetMode('gym')}
                className={`px-2.5 py-1 rounded-md text-xs font-display font-bold transition-all cursor-pointer whitespace-nowrap ${
                  lobby.mode === 'gym'
                    ? 'bg-[#ef4444] text-white shadow-[0_0_12px_rgba(239,68,68,0.5)]'
                    : 'text-[#ff8a8a] hover:bg-[#ef4444]/18 hover:text-[#ffd1d1]'
                }`}
                title="Always unlocked special level: 10 waves of Gym enemies with treadmills & lifting gear. Beat Big Al to unlock Gym Bro Cat!"
              >
                The Gym{save.gymCleared ? ' ★' : ''}
              </button>
              <button
                onClick={() => onSetMode('graveyard')}
                className={`px-2.5 py-1 rounded-md text-xs font-display font-bold transition-all cursor-pointer whitespace-nowrap ${
                  lobby.mode === 'graveyard'
                    ? 'bg-[#3ee89b] text-[#0c1a14] shadow-[0_0_12px_rgba(62,232,155,0.5)]'
                    : 'text-[#9cf6d9] hover:bg-[#3ee89b]/18 hover:text-[#d7ffef]'
                }`}
                title="Always unlocked special level: 10 waves through fog, iron gates, and carved headstones. Defeat Lord Sepulcher to unlock Necromancer!"
              >
                The Graveyard{save.graveyardCleared ? ' ★' : ''}
              </button>
              <button
                onClick={() => onSetMode('vs')}
                className={`px-2.5 py-1 rounded-md text-xs font-display font-bold transition-all cursor-pointer whitespace-nowrap ${
                  lobby.mode === 'vs'
                    ? 'bg-[#a855f7] text-white shadow-[0_0_12px_rgba(168,85,247,0.55)]'
                    : 'text-[#d8b4fe] hover:bg-[#a855f7]/20 hover:text-[#f3e8ff]'
                }`}
                title="5-Round Colosseum PvP! Brawl or 2v2 with Carnival Fun Shop. Complete 5 times to unlock Trickster!"
              >
                VS Mode
              </button>
              <button
                disabled={!bossRushUnlocked}
                onClick={() => bossRushUnlocked && onSetMode('boss_rush')}
                className={`px-2.5 py-1 rounded-md text-xs font-display font-bold transition-all whitespace-nowrap ${
                  !bossRushUnlocked
                    ? 'text-[#6c7380] cursor-not-allowed opacity-70'
                    : lobby.mode === 'boss_rush'
                      ? 'bg-[#e11d48] text-[#fff8e1] shadow-[0_0_14px_rgba(225,29,72,0.55)] cursor-pointer'
                      : 'text-[#ffd166] hover:bg-[#e11d48]/20 cursor-pointer'
                }`}
                title={
                  bossRushUnlocked
                    ? '11-Wave Boss Rush: all 10 classic bosses + Chrono-Rind Sovereign finale! Beat to unlock The Final Melon!'
                    : 'Clear Blob Madness, Mirror Arena, The Junkyard, and The Gym to unlock Boss Rush!'
                }
              >
                {!bossRushUnlocked ? <Lock size={10} className="inline -mt-0.5 mr-1" /> : null}
                Boss Rush{save.bossRushCleared ? ' ★' : ''}
              </button>
            </div>

            {/* Separate Music & SFX toggles */}
            <button
              onClick={onToggleMusicMute}
              className={`h-9 px-2.5 rounded-lg border inline-flex items-center gap-1 text-[11px] font-bold cursor-pointer transition-colors ${
                save.musicMuted
                  ? 'bg-[#1a1d22] border-[#343940] text-[#707885]'
                  : 'bg-[#222730] border-[#454d59] text-[#8fd3ff] hover:bg-[#2b323e]'
              }`}
              title={save.musicMuted ? 'Unmute background music' : 'Mute background music'}
              aria-label={save.musicMuted ? 'Unmute music' : 'Mute music'}
            >
              {save.musicMuted ? <Music size={14} className="opacity-50" /> : <Music2 size={14} />}
              <span className="hidden sm:inline">BGM</span>
            </button>

            <button
              onClick={onToggleSfxMute}
              className={`h-9 px-2.5 rounded-lg border inline-flex items-center gap-1 text-[11px] font-bold cursor-pointer transition-colors ${
                save.sfxMuted
                  ? 'bg-[#1a1d22] border-[#343940] text-[#707885]'
                  : 'bg-[#222730] border-[#454d59] text-[#f3f2ee] hover:bg-[#2b323e]'
              }`}
              title={save.sfxMuted ? 'Unmute sound effects' : 'Mute sound effects'}
              aria-label={save.sfxMuted ? 'Unmute SFX' : 'Mute SFX'}
            >
              {save.sfxMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              <span className="hidden sm:inline">SFX</span>
            </button>

            {/* Credits Modal Trigger */}
            <button
              onClick={() => setShowCredits(true)}
              className="h-9 px-2.5 rounded-lg bg-[#222730] border border-[#454d59] text-[#f5d27d] hover:bg-[#2b323e] hover:border-[#f5be41]/60 inline-flex items-center gap-1 text-[11px] font-bold cursor-pointer transition-colors"
              title="View game credits"
            >
              <Award size={14} />
              <span className="hidden sm:inline">Credits</span>
            </button>

            {/* Inline-Confirmed Per-Slot Reset Progress */}
            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="h-9 px-2.5 rounded-lg bg-[#1c1f24] border border-[#343940] text-[#b4bcc8] hover:text-[#ff9aa6] hover:border-[#f46868]/60 inline-flex items-center gap-1 text-[11px] font-bold cursor-pointer transition-colors"
                title={`Reset Save File ${activeSaveSlot + 1} only`}
              >
                <RotateCcw size={13} />
                <span className="hidden sm:inline">Reset</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1 bg-[#2b171b] border border-[#f46868]/70 rounded-lg px-2 py-1">
                <span className="text-[10px] font-bold text-[#ffb0ba]">
                  Reset Save {activeSaveSlot + 1}?
                </span>
                <button
                  onClick={handleConfirmReset}
                  className="px-2 py-0.5 rounded bg-[#f46868] hover:bg-[#ff7d8d] text-white text-[10px] font-bold cursor-pointer"
                >
                  Yes
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="px-1.5 py-0.5 rounded bg-[#2a2f37] text-[#d4dae2] text-[10px] font-bold cursor-pointer"
                >
                  No
                </button>
              </div>
            )}

            {save.savedRun && (
              <button
                onClick={onResumeRun}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#f5be41] hover:bg-[#ffd06b] active:scale-[0.98] text-[#1a1408] font-display font-bold text-sm shadow transition-all cursor-pointer whitespace-nowrap"
                title={`Resume saved run at Wave ${save.savedRun.wave + 1}`}
              >
                Resume W{save.savedRun.wave + 1}
              </button>
            )}

            <button
              onClick={onStart}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#7ce85b] hover:bg-[#8ef06f] active:scale-[0.98] text-[#111610] font-display font-bold text-base shadow-[0_4px_16px_rgba(124,232,91,0.3)] transition-all cursor-pointer whitespace-nowrap"
            >
              <Play size={16} fill="currentColor" />
              {lobby.mode === 'vs' ? 'Start VS Match' : 'Start Run'}
            </button>
          </div>
        </div>

        {/* 3 Independent Save File Selector Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {saveSlotSummaries.map((summary) => {
            const isActive = summary.slot === activeSaveSlot;
            return (
              <button
                key={summary.slot}
                onClick={() => {
                  setConfirmReset(false);
                  onSwitchSaveSlot(summary.slot);
                }}
                className={`flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl border-2 text-left transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#1f2920] border-[#7ce85b] shadow-[0_0_0_1px_rgba(124,232,91,0.28)]'
                    : 'bg-[#16191e] border-[#2d323b] hover:border-[#555e6d] hover:bg-[#1b1f26]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <HardDrive
                    size={15}
                    className={isActive ? 'text-[#7ce85b] shrink-0' : 'text-[#88919e] shrink-0'}
                  />
                  <div className="min-w-0">
                    <div
                      className={`font-display font-bold text-sm leading-tight ${
                        isActive ? 'text-[#f3f2ee]' : 'text-[#bcc4d0]'
                      }`}
                    >
                      Save File {summary.slot + 1}
                    </div>
                    <div className="text-[11px] font-mono-num text-[#959ea9] truncate">
                      {summary.unlockedCount}/{CHARACTERS.length} cats · D{summary.maxDangerUnlocked} ·{' '}
                      {summary.totalKills} kills
                    </div>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-mono-num font-bold shrink-0 ${
                    isActive ? 'text-[#7ce85b]' : 'text-[#6c7583]'
                  }`}
                >
                  {isActive ? 'ACTIVE' : 'LOAD'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Danger Exclusive Enemy, Boss Kit & Arena Info Strip */}
        {lobby.mode === 'blob_madness' ? (
          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1.1fr_auto] gap-2 px-3.5 py-2 bg-[#2a1421] border border-[#ff6eb8]/55 rounded-xl text-xs items-center">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
              <span className="font-display font-bold text-[#ff87c6]">
                Blob Madness · {BLOB_MADNESS_WAVES} Waves
              </span>
              <span className="text-white/25">·</span>
              <span className="text-[#ffd6ec]">Pink Coral Arena · Blobfish Only</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0 text-[11px]">
              <span className="text-[#ffb3db] font-semibold">
                Boss: King Blobfish
              </span>
              <span className="text-[#e8b8d1] truncate">
                (Belly-Flop · Bubble Barrage · Mortars · Tidal Dash)
              </span>
              <span className="text-white/25">·</span>
              <span className="text-[#ff9ed0] font-semibold">Foes: 5 Original Blobfish Types</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] shrink-0">
              <span className="text-[#ffe082] font-semibold">
                {save.blobMadnessCleared ? 'Unlocked: Blobit' : 'Unlocks: Blobit'}
              </span>
            </div>
          </div>
        ) : lobby.mode === 'mirror_arena' ? (
          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1.1fr_auto] gap-2 px-3.5 py-2 bg-[#142538] border border-[#73e2ff]/55 rounded-xl text-xs items-center">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
              <span className="font-display font-bold text-[#8cf5ff]">
                Mirror Arena · {MIRROR_ARENA_WAVES} Waves
              </span>
              <span className="text-white/25">·</span>
              <span className="text-[#dafaff]">Locked Mirror Maze · Live Reflections</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0 text-[11px]">
              <span className="text-[#9cf2ff] font-semibold">Boss: The Prism Sovereign</span>
              <span className="text-[#c5dceb] truncate">(Mirror Lasers · Decoys · Shard Nova)</span>
              <span className="text-white/25">·</span>
              <span className="text-[#8cf5ff] font-semibold">Foes: 5 Glass Creatures</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] shrink-0">
              <span className="text-[#ffe082] font-semibold">
                {save.mirrorArenaCleared ? 'Unlocked: Phantasm' : 'Unlocks: Phantasm'}
              </span>
            </div>
          </div>
        ) : lobby.mode === 'junkyard' ? (
          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1.1fr_auto] gap-2 px-3.5 py-2 bg-[#2b2016] border border-[#f5be41]/55 rounded-xl text-xs items-center">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
              <span className="font-display font-bold text-[#ffd873]">
                The Junkyard · {JUNKYARD_WAVES} Waves
              </span>
              <span className="text-white/25">·</span>
              <span className="text-[#f5dec1]">Gears · Old Microwaves · Vacuum Piles</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0 text-[11px]">
              <span className="text-[#ffaa44] font-semibold">Boss: The Old Mech</span>
              <span className="text-[#e6cfb0] truncate">(Missile Arm · Grab &amp; Throw · Sky Crash)</span>
              <span className="text-white/25">·</span>
              <span className="text-[#f5be41] font-semibold">Foes: 5 Scrap &amp; Tech Bots</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] shrink-0">
              <span className="text-[#7ce85b] font-semibold">
                {save.junkyardCleared ? 'Unlocked: The New Mech' : 'Unlocks: The New Mech'}
              </span>
            </div>
          </div>
        ) : lobby.mode === 'gym' ? (
          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1.1fr_auto] gap-2 px-3.5 py-2 bg-[#251819] border border-[#ef4444]/55 rounded-xl text-xs items-center">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
              <span className="font-display font-bold text-[#ff8a8a]">
                The Gym · {GYM_WAVES} Waves
              </span>
              <span className="text-white/25">·</span>
              <span className="text-[#f1d6d6]">Treadmills · Squat Racks · Benches &amp; Weights</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0 text-[11px]">
              <span className="text-[#fbbf24] font-semibold">Boss: Big Al</span>
              <span className="text-[#f1d6d6] truncate">(Custom Theme · Flex Shield · Barbell Charge)</span>
              <span className="text-white/25">·</span>
              <span className="text-[#ff8a8a] font-semibold">Foes: 5 Gym Beasts</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] shrink-0">
              <span className="text-[#7ce85b] font-semibold">
                {save.gymCleared ? 'Unlocked: Gym Bro Cat' : 'Unlocks: Gym Bro Cat'}
              </span>
            </div>
          </div>
        ) : lobby.mode === 'graveyard' ? (
          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1.1fr_auto] gap-2 px-3.5 py-2 bg-[#161a1e] border border-[#3ee89b]/50 rounded-xl text-xs items-center">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
              <span className="font-display font-bold text-[#9cf6d9]">
                The Graveyard · {GRAVEYARD_WAVES} Waves
              </span>
              <span className="text-white/25">·</span>
              <span className="text-[#c9c2b2]">Iron Gates · Headstones · Lantern Mist</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0 text-[11px]">
              <span className="text-[#3ee89b] font-semibold">Boss: Lord Sepulcher</span>
              <span className="text-[#c9c2b2] truncate">(Pipe Organ Theme · Soul Bell · Risen Dead)</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] shrink-0">
              <span className="text-[#3ee89b] font-semibold">
                {save.graveyardCleared ? 'Unlocked: Necromancer' : 'Unlocks: Necromancer'}
              </span>
            </div>
          </div>
        ) : lobby.mode === 'vs' ? (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-[#231630] border border-[#a855f7]/60 rounded-xl text-xs">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="font-display font-bold text-[#e9d5ff]">
                VS Mode · 5 Rounds · Colosseum Arena
              </span>
              <span className="text-white/25">·</span>
              <span className="text-[#d8b4fe]">
                10 Tier III–IV Level-Ups · Pick 1 of 8 Tier IV Weapons · +2000% HP (21×) · Carnival Fun Shop for winners
              </span>
            </div>
            {lobby.playerCount >= 3 && (
              <div className="flex items-center gap-1 bg-[#140c1f] border border-[#a855f7]/45 rounded-lg p-0.5 shrink-0">
                <button
                  onClick={() => onSetVsFormat('brawl')}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                    lobby.vsFormat === 'brawl' ? 'bg-[#a855f7] text-white' : 'text-[#d8b4fe] hover:text-white'
                  }`}
                >
                  Brawl (FFA)
                </button>
                {lobby.playerCount === 3 && (
                  <button
                    onClick={() => onSetVsFormat('2v1')}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                      lobby.vsFormat === '2v1' ? 'bg-[#a855f7] text-white' : 'text-[#d8b4fe] hover:text-white'
                    }`}
                  >
                    2v1 Teams
                  </button>
                )}
                {lobby.playerCount === 4 && (
                  <>
                    <button
                      onClick={() => onSetVsFormat('2v2')}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                        lobby.vsFormat === '2v2' ? 'bg-[#a855f7] text-white' : 'text-[#d8b4fe] hover:text-white'
                      }`}
                    >
                      2v2 Teams
                    </button>
                    <button
                      onClick={() => onSetVsFormat('3v1')}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                        lobby.vsFormat === '3v1' ? 'bg-[#a855f7] text-white' : 'text-[#d8b4fe] hover:text-white'
                      }`}
                    >
                      3v1 Teams
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        ) : lobby.mode === 'boss_rush' ? (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-[#2a0c16] border border-[#ffd166]/65 rounded-xl text-xs">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-display font-bold text-[#ffd166]">
                Boss Rush · {BOSS_RUSH_WAVES} Waves
              </span>
              <span className="text-white/25">·</span>
              <span className="text-[#ffe4e6]">
                D0–D5 → King Blobfish → Prism Sovereign → Old Mech → Big Al → <strong className="text-[#ffd166]">Chrono-Rind Sovereign</strong>
              </span>
            </div>
            <div className="text-[11px] font-mono-num text-[#ffd166]">
              Bounty: 500 → 1,400 Seeds · Unlocks The Final Melon
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr_auto] gap-2 px-3.5 py-2 bg-[#16191e] border border-[#2d323b] rounded-xl text-xs items-center">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
              <span className="font-display font-bold" style={{ color: activeDanger.accentColor }}>
                {activeDanger.name}
              </span>
              <span className="text-white/20">·</span>
              <span className="text-[#f3f2ee] font-semibold">{activeDanger.ruleTitle}</span>
              <span className="text-[#c5cbd3]">{activeDanger.ruleDesc}</span>
              <span className="text-white/20">·</span>
              <span className="text-[#ffd166]">{activeDanger.hazardName}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0 text-[11px]">
              <span className="text-[#ff9aa6] font-semibold">
                Boss: {activeDanger.bossName}
              </span>
              <span className="text-[#9aa1ad] truncate">({activeDanger.bossSignature})</span>
              <span className="text-white/20">·</span>
              <span className="text-[#8fd3ff] font-semibold">
                Foe: {activeDanger.exclusiveEnemyName}
              </span>
              <span className="text-[#9aa1ad] truncate hidden xl:inline">
                — {activeDanger.exclusiveEnemyDesc}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[#9aa1ad] shrink-0">
              <span className="text-[#f5be41] font-semibold">
                Map (P1): {activeArena.name}
                {Math.abs(stackedArenaScale - 1) > 0.02 ? ` · ${Math.round(stackedArenaScale * 100)}%` : ''}
              </span>
            </div>
          </div>
        )}

        {/* Upper Row: 1–4 Active Player Slots (Brotato Multiplayer Select) */}
        <div
          className={`grid gap-2.5 ${
            lobby.playerCount === 1
              ? 'grid-cols-1'
              : lobby.playerCount === 2
                ? 'grid-cols-1 sm:grid-cols-2'
                : lobby.playerCount === 3
                  ? 'grid-cols-1 sm:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {Array.from({ length: lobby.playerCount }).map((_, idx) => {
            const slotIdx = idx as PlayerSlotIndex;
            const binding = getPlayerBinding(slotIdx, lobby.playerCount);
            const slotCfg = lobby.slots[slotIdx];
            const charDef = CHARACTER_MAP[slotCfg.characterId];
            const isEditing = safeActiveSlot === slotIdx;
            const isLockedIn = slotLocked[slotIdx];
            const cursorChar = CHARACTERS[slotCursors[slotIdx]] ?? charDef;
            const hoveredForThisSlot = lobby.playerCount >= 2 && isEditing && hoveredCharId ? CHARACTER_MAP[hoveredCharId] : null;
            const previewChar = hoveredForThisSlot ?? (lobby.playerCount >= 2 ? cursorChar : charDef);
            const previewUnlocked = save.unlockedCharacters.includes(previewChar.id);
            const previewStats =
              lobby.playerCount >= 2
                ? computePlayerStats(previewChar.id, {}, {}, { wave: 1, teamLevel: 1, weapons: [], structuresCount: 0, tempWaveMeleeBonus: 0, vampireHpGained: 0, hpRatio: 1 })
                : null;
            const statFmt = (v: number, pct = false) => `${v > 0 ? `+${v}` : v}${pct ? '%' : ''}`;
            const statTone = (v: number) => (v > 0 ? 'text-[#6ee755]' : v < 0 ? 'text-[#f46868]' : 'text-[#c9d0da]');

            return (
              <div
                key={slotIdx}
                onClick={() => setActiveSlot(slotIdx)}
                className="rounded-xl p-3 bg-gradient-to-b from-[#1e2228] to-[#171a1f] border-2 transition-all cursor-pointer shadow-md"
                style={{
                  borderColor: isLockedIn ? '#4ade80' : isEditing ? binding.color : '#2f343b',
                  boxShadow: isLockedIn
                    ? '0 0 18px rgba(74, 222, 128, 0.55), inset 0 0 0 1px rgba(74,222,128,0.4)'
                    : isEditing
                      ? `0 0 0 1px ${binding.color}40`
                      : undefined,
                }}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] pb-1.5 border-b border-white/8">
                  <span className="font-mono-num font-bold" style={{ color: isLockedIn ? '#4ade80' : binding.color }}>
                    {binding.label} · {binding.moveKeys}
                  </span>
                  <span className={`font-mono-num font-bold ${isLockedIn ? 'text-[#4ade80]' : 'text-[#8f96a0]'}`}>
                    {isLockedIn ? 'LOCKED · Dash unlocks' : `Lock: ${binding.dashKey}`}
                  </span>
                </div>

                <div className="flex items-center gap-3 mt-2">
                  <MelonPortrait characterId={previewChar.id} size={44} locked={!previewUnlocked} />
                  <div className="min-w-0 flex-1">
                    <div className="font-display font-bold text-base text-[#f3f2ee] truncate">
                      {previewChar.name}
                    </div>
                    <div className="text-[11px] text-[#9ea5b0] truncate">
                      {previewUnlocked
                        ? previewChar.isArchitect
                          ? 'Mega-Turret · Custom Shop'
                          : previewChar.isFinalMelon
                            ? 'Boss Morph (10s, 1×/wave) · No Dash'
                            : previewChar.isNewMech
                              ? 'No Weapons · Mech Evolution'
                              : previewChar.burningTrail
                                ? 'No Weapons · 500% Speed Fire'
                                : previewChar.maxWeapons === 0
                                  ? 'No Weapons (Explodes!)'
                                  : `${previewChar.maxWeapons} weapon slots`
                        : previewChar.unlockShort}
                      {previewUnlocked && previewChar.bodyScale && previewChar.bodyScale !== 1
                        ? ` · ${previewChar.bodyScale}× size`
                        : ''}
                    </div>
                  </div>
                </div>
                {lobby.mode === 'vs' && lobby.vsFormat !== 'brawl' && (
                  <div className="flex items-center gap-1.5 mt-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSetVsCustomTeam(slotIdx, 0);
                      }}
                      className={`flex-1 py-1 rounded text-[10px] font-bold border transition-colors cursor-pointer ${
                        (lobby.customTeams?.[slotIdx] ?? 0) === 0
                          ? 'bg-[#fb7185]/28 border-[#fb7185] text-[#ffe4e6]'
                          : 'bg-[#13161a] border-[#2e333a] text-[#8f96a0] hover:text-white'
                      }`}
                    >
                      Team Coral
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSetVsCustomTeam(slotIdx, 1);
                      }}
                      className={`flex-1 py-1 rounded text-[10px] font-bold border transition-colors cursor-pointer ${
                        (lobby.customTeams?.[slotIdx] ?? 0) === 1
                          ? 'bg-[#38bdf8]/28 border-[#38bdf8] text-[#e0f2fe]'
                          : 'bg-[#13161a] border-[#2e333a] text-[#8f96a0] hover:text-white'
                      }`}
                    >
                      Team Cobalt
                    </button>
                  </div>
                )}
                {lobby.playerCount >= 2 && previewStats && (
                  <div className="mt-2 pt-1.5 border-t border-white/8">
                    <div className="text-[10px] text-[#d5dce6] leading-snug mb-1.5 line-clamp-2">
                      <span className="font-bold text-[#ffd166]">{previewChar.specialTitle}:</span>{' '}
                      {previewChar.specialDescription}
                    </div>
                    <div className="grid grid-cols-4 gap-x-2 gap-y-0.5 text-[10px] font-mono-num tabular-nums">
                      <div className="flex justify-between gap-1">
                        <span className="text-[#8f96a0]">HP</span>
                        <span className="text-[#f3f2ee] font-bold">{previewStats.maxHp}</span>
                      </div>
                      <div className="flex justify-between gap-1">
                        <span className="text-[#8f96a0]">DMG</span>
                        <span className={`font-bold ${statTone(previewStats.damagePct)}`}>{statFmt(previewStats.damagePct, true)}</span>
                      </div>
                      <div className="flex justify-between gap-1">
                        <span className="text-[#8f96a0]">SPD</span>
                        <span className={`font-bold ${statTone(previewStats.moveSpeedPct)}`}>{statFmt(previewStats.moveSpeedPct, true)}</span>
                      </div>
                      <div className="flex justify-between gap-1">
                        <span className="text-[#8f96a0]">ATK</span>
                        <span className={`font-bold ${statTone(previewStats.attackSpeedPct)}`}>{statFmt(previewStats.attackSpeedPct, true)}</span>
                      </div>
                      <div className="flex justify-between gap-1">
                        <span className="text-[#8f96a0]">CRT</span>
                        <span className={`font-bold ${statTone(previewStats.critChance)}`}>{statFmt(previewStats.critChance, true)}</span>
                      </div>
                      <div className="flex justify-between gap-1">
                        <span className="text-[#8f96a0]">ARM</span>
                        <span className={`font-bold ${statTone(previewStats.armor)}`}>{statFmt(previewStats.armor)}</span>
                      </div>
                      <div className="flex justify-between gap-1">
                        <span className="text-[#8f96a0]">DDG</span>
                        <span className={`font-bold ${statTone(previewStats.dodge)}`}>{statFmt(previewStats.dodge, true)}</span>
                      </div>
                      <div className="flex justify-between gap-1">
                        <span className="text-[#8f96a0]">LCK</span>
                        <span className={`font-bold ${statTone(previewStats.luck)}`}>{statFmt(previewStats.luck)}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Starting Weapon Choice / Special Banner */}
                {charDef.isArchitect ? (
                  <div className="mt-2 px-2.5 py-1.5 rounded-md bg-[#12262f] border border-[#47c8ff]/45 text-[11px] text-[#9be4ff] inline-flex items-center gap-1.5 w-full">
                    <Wrench size={12} className="shrink-0" />
                    <span className="truncate">Solo Mega-Turret · 10 Architect modules</span>
                  </div>
                ) : charDef.maxWeapons > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    {charDef.startingWeapons.map((wId) => {
                      const wDef = WEAPON_MAP[wId];
                      const selected = slotCfg.startingWeapon === wId;
                      return (
                        <button
                          key={wId}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveSlot(slotIdx);
                            onSetSlotWeapon(slotIdx, wId);
                          }}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-medium transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#2a3138] border-[#f5be41] text-[#fff6dc]'
                              : 'bg-[#13161a] border-[#2e333a] text-[#9aa1ab] hover:text-white'
                          }`}
                          title={wDef.shortDesc}
                        >
                          <WeaponIcon id={wId} size={17} />
                          <span className="truncate max-w-[84px]">{wDef.name}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-2 px-2.5 py-1.5 rounded-md bg-[#2b1a1e] border border-[#f46868]/40 text-[11px] text-[#ff9aa6]">
                    {charDef.isNewMech
                      ? 'Starts unarmed · Right Arm W1 → Left W5 → Legs W10 → Helmet W15'
                      : charDef.burningTrail
                        ? 'Starts unarmed · 500% speed + burning fire trail'
                        : 'Starts unarmed · Explodes on damage taken'}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Lower Split: 47-Cat Compact Grid + Rich Hover Stat Card */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-3 items-stretch">
          <div className="bg-gradient-to-b from-[#1b1f25] to-[#16191e] border border-[#343944] rounded-xl p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9ea5b0] mb-2">
              <span>
                Select cat for{' '}
                <strong style={{ color: getPlayerBinding(safeActiveSlot, lobby.playerCount).color }}>
                  {getPlayerBinding(safeActiveSlot, lobby.playerCount).label}
                </strong>{' '}
                — hover any cat to inspect stats, turret traits, size & map shape
              </span>
              <span className="font-mono-num text-[#d5dce6]">
                {save.unlockedCharacters.length}/{CHARACTERS.length} unlocked
              </span>
            </div>

            <div ref={charGridRef} className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 xl:grid-cols-12 gap-1.5">
              {CHARACTERS.map((c, charIdx) => {
                const unlocked = save.unlockedCharacters.includes(c.id);
                const selectedBySlots = Array.from({ length: lobby.playerCount })
                  .map((_, i) => (lobby.slots[i].characterId === c.id ? i : -1))
                  .filter((i) => i >= 0);
                const isInspected = inspectedCharId === c.id;
                const hasMapMod = Boolean(c.arenaShape && c.arenaShape !== 'standard');
                const hasSizeMod = Boolean(c.bodyScale && c.bodyScale !== 1);
                const isEng = Boolean(
                  c.isArchitect ||
                    c.turretDmgMult ||
                    c.extraStructureCap ||
                    c.structureDiscount ||
                    c.freeStartStructure
                );
                const isSoloUnarmed = c.maxWeapons === 0 && !c.isArchitect;
                const isStarter = STARTER_CHARACTERS.includes(c.id);
                const isBlobit = c.id === 'blobit';
                const badgeTag = isBlobit
                  ? 'BLOB'
                  : c.id === 'hypersonic'
                    ? 'HYP'
                    : c.id === 'phantasm'
                      ? 'MIR'
                      : c.id === 'new_mech'
                    ? 'MECH'
                    : c.id === 'trickster'
                      ? 'TRK'
                      : c.id === 'final_melon'
                        ? 'FIN'
                        : c.isArchitect
                          ? 'ARCH'
                          : hasSizeMod
                            ? `${c.bodyScale}×`
                            : hasMapMod
                              ? 'MAP'
                              : isEng
                                ? 'ENG'
                                : isSoloUnarmed
                                  ? 'NO W'
                                  : isStarter
                                    ? 'BASIC'
                                    : null;
                const bestBadge = unlocked ? save.bestWinBadgeByChar?.[c.id] : undefined;
                const badgeMeta = bestBadge ? WIN_BADGE_META[bestBadge] : null;
                const cardStyle =
                  badgeMeta && !isInspected
                    ? { background: badgeMeta.bg, borderColor: badgeMeta.border }
                    : undefined;

                return (
                  <button
                    key={c.id}
                    onMouseEnter={() => setHoveredCharId(c.id)}
                    onMouseLeave={() => setHoveredCharId(null)}
                    onFocus={() => setHoveredCharId(c.id)}
                    onClick={() => {
                      const nextCursors: [number, number, number, number] = [...slotCursorsRef.current];
                      nextCursors[safeActiveSlot] = charIdx;
                      slotCursorsRef.current = nextCursors;
                      setSlotCursors(nextCursors);
                      if (unlocked) onSetSlotCharacter(safeActiveSlot, c.id);
                    }}
                    style={cardStyle}
                    className={`relative aspect-square rounded-lg border-2 flex flex-col items-center justify-center p-1 transition-all ${
                      isInspected
                        ? 'bg-[#2a3038] border-[#f5be41] scale-[1.06] z-10 shadow-lg'
                        : unlocked
                          ? isBlobit
                            ? 'bg-[#2b1a26] border-[#ff6eb8]/65 hover:border-[#ff9ed0]'
                            : 'bg-[#21252b] border-[#383e47] hover:border-[#76808e]'
                          : 'bg-[#14171b] border-[#252930] opacity-72'
                    } ${unlocked ? 'cursor-pointer' : 'cursor-help'}`}
                    title={
                      unlocked
                        ? badgeMeta
                          ? `${c.name} — Best Clear: ${badgeMeta.label}`
                          : c.name
                        : `${c.name} — ${c.unlockShort}`
                    }
                  >
                    <MelonPortrait characterId={c.id} size={30} locked={!unlocked} />
                    {!unlocked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/32 rounded-md">
                        <Lock size={13} className="text-[#d4d8de]" />
                      </div>
                    )}
                    {unlocked && badgeTag && (
                      <span
                        className={`absolute bottom-0.5 right-0.5 px-1 rounded text-[7.5px] font-mono-num font-bold leading-tight bg-[#0e1014]/92 border ${
                          badgeTag === 'BLOB'
                            ? 'border-[#ff6eb8]/75 text-[#ff9ed0]'
                            : badgeTag === 'ARCH' || badgeTag === 'ENG'
                              ? 'border-[#47c8ff]/60 text-[#8fe2ff]'
                              : badgeTag === 'NO W'
                                ? 'border-[#f46868]/60 text-[#ff9aa6]'
                                : badgeTag === 'BASIC'
                                  ? 'border-[#7ce85b]/55 text-[#9ef27f]'
                                  : 'border-[#f5be41]/55 text-[#f5be41]'
                        }`}
                        aria-hidden="true"
                      >
                        {badgeTag}
                      </span>
                    )}
                    {selectedBySlots.length > 0 && (
                      <div className="absolute top-0.5 left-0.5 flex gap-0.5">
                        {selectedBySlots.map((si) => {
                          const lockedGreen = slotLocked[si];
                          return (
                            <span
                              key={si}
                              className="w-2.5 h-2.5 rounded-full border"
                              style={{
                                backgroundColor: lockedGreen ? '#4ade80' : getPlayerBinding(si as PlayerSlotIndex, lobby.playerCount).color,
                                borderColor: lockedGreen ? '#dcfce7' : '#101216',
                                boxShadow: lockedGreen ? '0 0 8px #4ade80' : undefined,
                              }}
                            />
                          );
                        })}
                      </div>
                    )}
                    {lobby.playerCount >= 2 &&
                      Array.from({ length: lobby.playerCount }).some((_, si) => CHARACTERS[slotCursors[si]]?.id === c.id) && (
                        <div
                          className="absolute inset-0 rounded-lg pointer-events-none"
                          style={{
                            boxShadow: Array.from({ length: lobby.playerCount }).some(
                              (_, si) => CHARACTERS[slotCursors[si]]?.id === c.id && slotLocked[si]
                            )
                              ? 'inset 0 0 0 2px #4ade80, 0 0 12px rgba(74,222,128,0.6)'
                              : 'inset 0 0 0 2px rgba(255,255,255,0.65)',
                          }}
                        />
                      )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rich Brotato-Style Hover / Inspect Card */}
          <div className="bg-gradient-to-b from-[#1d2127] to-[#16191e] border border-[#3d4450] rounded-xl p-4 flex flex-col justify-between min-h-[260px] shadow-lg">
            <div>
              <div className="flex items-center gap-3 pb-3 border-b border-white/8">
                <MelonPortrait characterId={inspectedChar.id} size={56} locked={!inspectedUnlocked} />
                <div className="min-w-0">
                  <div className="font-display text-xl font-bold text-[#f3f2ee] leading-tight">
                    {inspectedChar.name}
                  </div>
                  <div className="text-xs text-[#9ea5b0] mt-0.5">
                    {inspectedUnlocked ? inspectedChar.specialTitle : 'Locked Character'}
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#d5dae0] mt-3 leading-relaxed">
                {inspectedChar.specialDescription}
              </p>

              {(inspectedChar.arenaShape && inspectedChar.arenaShape !== 'standard') ||
              (inspectedChar.bodyScale && inspectedChar.bodyScale !== 1) ||
              inspectedChar.isArchitect ? (
                <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono-num">
                  {inspectedChar.isArchitect && (
                    <span className="text-[#8fe2ff] font-bold">Custom Turret Shop & UI</span>
                  )}
                  {inspectedChar.arenaShape && inspectedChar.arenaShape !== 'standard' && (
                    <span className="text-[#f5be41] font-semibold">
                      Arena: {ARENA_CONFIGS[inspectedChar.arenaShape].name}
                    </span>
                  )}
                  {inspectedChar.bodyScale && inspectedChar.bodyScale !== 1 && (
                    <span className="text-[#8fd3ff] font-semibold">
                      Body Size: {inspectedChar.bodyScale}×
                    </span>
                  )}
                </div>
              ) : null}

              {/* Stat Highlights */}
              <div className="mt-3 flex flex-col gap-1.5">
                {inspectedChar.statHighlights.map((h, i) => (
                  <div
                    key={i}
                    className={`text-xs font-medium leading-snug ${
                      h.tone === 'positive'
                        ? 'text-[#6ee755]'
                        : h.tone === 'negative'
                          ? 'text-[#f46868]'
                          : 'text-[#f5be41]'
                    }`}
                  >
                    {h.text}
                  </div>
                ))}
              </div>
            </div>

            {/* Footer: Unlock Requirement OR Best Wave */}
            <div className="mt-4 pt-2.5 border-t border-white/8 text-xs">
              {inspectedUnlocked ? (
                <div className="flex items-center justify-between text-[#9ea5b0]">
                  <span className="font-mono-num">
                    {(save.bestWaves[inspectedChar.id] ?? 0) > 0
                      ? `Best wave: ${save.bestWaves[inspectedChar.id]}`
                      : 'Not played yet'}
                  </span>
                  <span className="text-[#7ce85b] font-semibold">Click tile to equip</span>
                </div>
              ) : (
                <div>
                  <div className="text-[#ff8392] font-semibold flex items-center gap-1.5">
                    <Lock size={12} className="shrink-0" />
                    <span>Unlock: {inspectedChar.unlockRequirement}</span>
                  </div>
                  <div className="text-[#f5be41] font-mono-num mt-1">
                    Progress: {getUnlockProgressText(inspectedChar.id, save)}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Credits Modal */}
      {showCredits && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => setShowCredits(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Game Credits"
        >
          <div
            className="w-full max-w-md bg-gradient-to-b from-[#20242c] to-[#16191f] border-2 border-[#464e5c] rounded-2xl p-6 text-center shadow-2xl animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2 text-[#f5be41]">
                <Award size={20} />
                <h2 className="font-display text-2xl font-bold text-[#f3f2ee]">Credits</h2>
              </div>
              <button
                onClick={() => setShowCredits(false)}
                className="w-8 h-8 rounded-lg bg-[#252a33] hover:bg-[#323845] text-[#cbd3df] inline-flex items-center justify-center cursor-pointer"
                aria-label="Close credits"
              >
                <X size={16} />
              </button>
            </div>

            <div className="py-6 flex flex-col gap-5">
              <div>
                <div className="font-display text-xl font-bold text-[#7ce85b]">
                  Melon Cat Arena
                </div>
              </div>

              <div className="bg-[#12151a] border border-[#2f3540] rounded-xl px-4 py-3.5">
                <div className="text-[11px] uppercase tracking-wider text-[#929ba8] font-semibold">
                  Lead developer
                </div>
                <div className="font-display text-2xl font-bold text-[#f3f2ee] mt-0.5">
                  Alwooono
                </div>
              </div>

              <div className="bg-[#12151a] border border-[#2f3540] rounded-xl px-4 py-3.5">
                <div className="text-[11px] uppercase tracking-wider text-[#929ba8] font-semibold">
                  Special thanks to
                </div>
                <div className="font-display text-2xl font-bold text-[#f5be41] mt-0.5">
                  Blobit, Blobci &amp; Blober
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowCredits(false)}
              className="w-full py-2.5 px-4 rounded-lg bg-[#7ce85b] hover:bg-[#8ef06f] text-[#111610] font-display font-bold text-base cursor-pointer transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
