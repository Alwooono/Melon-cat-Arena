import { Infinity as InfinityIcon, RotateCcw, Trophy, Users } from 'lucide-react';
import { CHARACTER_MAP, TIER_COLORS } from '../game/data';
import { CharacterId, HudSnapshot, WeaponTier } from '../game/types';
import { MelonPortrait } from './MelonPortrait';

interface EndScreenProps {
  snap: HudSnapshot;
  onPlayAgain: () => void;
  onContinueEndless: () => void;
  onSelectCharacters: () => void;
}

export function EndScreen({
  snap,
  onPlayAgain,
  onContinueEndless,
  onSelectCharacters,
}: EndScreenProps) {
  const won = snap.phase === 'VICTORY';
  const minutes = Math.floor(snap.runTimeSec / 60);
  const seconds = Math.floor(snap.runTimeSec % 60);
  const tierLabel = TIER_COLORS[Math.min(4, Math.max(1, snap.highestTierHeld)) as WeaponTier].label;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#121417]/90 backdrop-blur-sm overflow-y-auto melon-scroll">
      <div className="w-full max-w-2xl bg-[#1a1d21] border border-[#3a4048] rounded-2xl p-6 shadow-2xl animate-pop-in text-center my-auto">
        <h2
          className={`font-display text-3xl sm:text-4xl font-bold ${
            won ? 'text-[#f5be41]' : 'text-[#f46868]'
          }`}
        >
          {won
            ? snap.mode === 'blob_madness'
              ? 'Blob Madness Cleared!'
              : `Danger ${snap.danger} Cleared!`
            : 'Run Over'}
        </h2>
        <div className="text-sm text-[#a6adb8] mt-1 font-mono-num">
          Wave {snap.wave}/{snap.maxWaves}
          <span className="mx-2 text-white/25">·</span>
          Team Lv {snap.level}
          <span className="mx-2 text-white/25">·</span>
          {minutes}:{seconds.toString().padStart(2, '0')}
          {snap.isNewBestWave && (
            <span className="ml-2 text-[#6ee755] font-bold">· New Best</span>
          )}
        </div>

        {/* Player Cards Row */}
        <div
          className={`grid gap-2.5 mt-5 ${
            snap.players.length === 1
              ? 'grid-cols-1 max-w-xs mx-auto'
              : snap.players.length === 2
                ? 'grid-cols-2'
                : 'grid-cols-2 sm:grid-cols-4'
          }`}
        >
          {snap.players.map((p) => (
            <div
              key={p.slot}
              className="rounded-xl p-3 bg-[#22252a] border text-center"
              style={{ borderColor: p.color }}
            >
              <div className="flex justify-center pt-1">
                <MelonPortrait characterId={p.characterId} size={44} />
              </div>
              <div className="font-mono-num text-[11px] font-bold mt-2" style={{ color: p.color }}>
                {p.label} · {CHARACTER_MAP[p.characterId].name}
              </div>
              <div className="text-[11px] text-[#9ea5b0] font-mono-num mt-0.5">
                {p.kills} kills · {p.damageTaken} dmg taken
              </div>
            </div>
          ))}
        </div>

        {/* Run Summary Stats */}
        <div className="grid grid-cols-3 gap-2.5 mt-4 text-left">
          <div className="bg-[#141619] border border-[#2c3036] rounded-xl p-3">
            <div className="text-[11px] text-[#8f96a0]">Total Kills</div>
            <div className="font-mono-num text-xl font-bold text-[#f3f2ee]">{snap.totalKills}</div>
          </div>
          <div className="bg-[#141619] border border-[#2c3036] rounded-xl p-3">
            <div className="text-[11px] text-[#8f96a0]">Best Weapon</div>
            <div className="font-display text-lg font-bold text-[#6ee755]">{tierLabel}</div>
          </div>
          <div className="bg-[#141619] border border-[#2c3036] rounded-xl p-3">
            <div className="text-[11px] text-[#8f96a0]">
              {snap.mode === 'blob_madness' ? 'Special Mode' : 'Danger Tier'}
            </div>
            <div
              className={`font-mono-num text-xl font-bold ${
                snap.mode === 'blob_madness' ? 'text-[#ff87c6]' : 'text-[#f46868]'
              }`}
            >
              {snap.mode === 'blob_madness' ? 'Blob' : `D${snap.danger}`}
            </div>
          </div>
        </div>

        {/* Newly Unlocked Cats / Danger Tiers */}
        {snap.recentUnlocks.length > 0 && (
          <div className="mt-4 p-3.5 rounded-xl bg-[#1f2c1f] border border-[#6ee755]/45 text-left">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#6ee755] mb-2">
              <Trophy size={14} />
              Unlocked This Run
            </div>
            <div className="flex flex-wrap gap-3">
              {snap.recentUnlocks.map((u) => (
                <div key={u.id} className="flex items-center gap-2.5">
                  {u.kind === 'character' && (
                    <MelonPortrait characterId={u.id as CharacterId} size={34} />
                  )}
                  <div>
                    <div className="font-display text-sm font-bold text-[#f3f2ee]">{u.name}</div>
                    <div className="text-[11px] text-[#b4c7af]">{u.reason}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5 mt-6">
          {won && (
            <button
              onClick={onContinueEndless}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#f5be41] hover:bg-[#ffca5c] text-[#1a1408] font-display font-bold text-base cursor-pointer whitespace-nowrap"
            >
              <InfinityIcon size={18} />
              Endless Mode
            </button>
          )}
          <button
            onClick={onPlayAgain}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#7ce85b] hover:bg-[#8ef06f] text-[#111610] font-display font-bold text-base cursor-pointer whitespace-nowrap"
          >
            <RotateCcw size={17} />
            Play Again
          </button>
          <button
            onClick={onSelectCharacters}
            className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#252a30] hover:bg-[#313740] border border-[#3d444d] text-[#f3f2ee] font-semibold text-sm cursor-pointer whitespace-nowrap"
          >
            <Users size={16} />
            Lobby
          </button>
        </div>
      </div>
    </div>
  );
}
