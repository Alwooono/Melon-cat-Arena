import { Infinity as InfinityIcon, RotateCcw, Trophy, Users } from 'lucide-react';
import { CHARACTER_MAP, DANGER_MAP, TIER_COLORS } from '../game/data';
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
  const isVsEnd = snap.phase === 'VS_END';
  const won = snap.phase === 'VICTORY' || isVsEnd;
  const minutes = Math.floor(snap.runTimeSec / 60);
  const seconds = Math.floor(snap.runTimeSec % 60);
  const tierLabel = TIER_COLORS[Math.min(4, Math.max(1, snap.highestTierHeld)) as WeaponTier].label;
  const orderedPlayers = isVsEnd
    ? [...snap.players].sort((a, b) => b.vsRoundWins - a.vsRoundWins)
    : snap.players;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#121417]/90 backdrop-blur-sm overflow-y-auto melon-scroll">
      <div className="w-full max-w-2xl bg-[#1a1d21] border border-[#3a4048] rounded-2xl p-6 shadow-2xl animate-pop-in text-center my-auto">
        <h2
          className={`font-display text-3xl sm:text-4xl font-bold ${
            won ? 'text-[#f5be41]' : 'text-[#f46868]'
          }`}
        >
          {isVsEnd
            ? snap.vsWinnerText || 'VS Match Complete!'
            : won
              ? snap.mode === 'blob_madness'
                ? 'Blob Madness Cleared!'
                : snap.mode === 'mirror_arena'
                  ? 'Mirror Arena Cleared!'
                  : snap.mode === 'junkyard'
                    ? 'The Junkyard Cleared!'
                    : snap.mode === 'gym'
                      ? 'The Gym Cleared!'
                      : snap.mode === 'graveyard'
                        ? 'The Graveyard Cleared!'
                        : snap.mode === 'boss_rush'
                          ? 'Boss Rush Cleared!'
                          : `${DANGER_MAP[snap.danger].name} Cleared!`
              : 'Run Over'}
        </h2>
        <div className="text-sm text-[#a6adb8] mt-1 font-mono-num">
          {isVsEnd ? (
            <>
              {snap.vsMaxRounds} Rounds · {snap.vsFormat === 'brawl' ? 'Brawl' : snap.vsFormat}
            </>
          ) : (
            <>
              Wave {snap.wave}/{snap.maxWaves}
              {snap.players.length === 1 && (
                <>
                  <span className="mx-2 text-white/25">·</span>
                  Lv {snap.level}
                </>
              )}
              <span className="mx-2 text-white/25">·</span>
              {minutes}:{seconds.toString().padStart(2, '0')}
              {snap.isNewBestWave && (
                <span className="ml-2 text-[#6ee755] font-bold">· New Best</span>
              )}
            </>
          )}
        </div>

        {/* Player Cards Row */}
        <div
          className={`grid gap-2.5 mt-5 ${
            orderedPlayers.length === 1
              ? 'grid-cols-1 max-w-xs mx-auto'
              : orderedPlayers.length === 2
                ? 'grid-cols-2'
                : 'grid-cols-2 sm:grid-cols-4'
          }`}
        >
          {orderedPlayers.map((p, idx) => (
            <div
              key={p.slot}
              className="rounded-xl p-3 bg-[#22252a] border text-center"
              style={{ borderColor: isVsEnd && idx === 0 ? '#f5be41' : p.color }}
            >
              <div className="flex justify-center pt-1">
                <MelonPortrait characterId={p.characterId} size={44} />
              </div>
              <div className="font-mono-num text-[11px] font-bold mt-2" style={{ color: p.color }}>
                {p.label} · {CHARACTER_MAP[p.characterId].name}
              </div>
              <div className="text-[11px] text-[#9ea5b0] font-mono-num mt-0.5">
                {isVsEnd
                  ? `${p.vsRoundWins} wins · ${p.damageTaken} dmg taken`
                  : `LV ${p.level} · ${p.kills} kills · ${p.damageTaken} dmg taken`}
              </div>
            </div>
          ))}
        </div>

        {/* Run Summary Stats */}
        <div className="grid grid-cols-3 gap-2.5 mt-4 text-left">
          <div className="bg-[#141619] border border-[#2c3036] rounded-xl p-3">
            <div className="text-[11px] text-[#8f96a0]">{isVsEnd ? 'VS Matches' : 'Total Kills'}</div>
            <div className="font-mono-num text-xl font-bold text-[#f3f2ee]">
              {isVsEnd ? snap.save.vsCompletions ?? 0 : snap.totalKills}
            </div>
          </div>
          <div className="bg-[#141619] border border-[#2c3036] rounded-xl p-3">
            <div className="text-[11px] text-[#8f96a0]">Best Weapon</div>
            <div className="font-display text-lg font-bold text-[#6ee755]">{tierLabel}</div>
          </div>
          <div className="bg-[#141619] border border-[#2c3036] rounded-xl p-3">
            <div className="text-[11px] text-[#8f96a0]">
              {snap.mode !== 'standard' ? 'Special Mode' : 'Danger Tier'}
            </div>
            <div
              className={`font-mono-num text-xl font-bold ${
                snap.mode === 'vs'
                  ? 'text-[#d8b4fe]'
                  : snap.mode === 'blob_madness'
                    ? 'text-[#ff87c6]'
                    : snap.mode === 'mirror_arena'
                      ? 'text-[#8cf5ff]'
                      : snap.mode === 'junkyard'
                        ? 'text-[#f5be41]'
                        : snap.mode === 'gym'
                          ? 'text-[#ff8a8a]'
                          : snap.mode === 'graveyard'
                            ? 'text-[#3ee89b]'
                            : snap.mode === 'boss_rush'
                              ? 'text-[#ffd166]'
                              : 'text-[#f46868]'
              }`}
            >
              {snap.mode === 'vs'
                ? 'VS'
                : snap.mode === 'blob_madness'
                  ? 'Blob'
                  : snap.mode === 'mirror_arena'
                    ? 'Mirror'
                    : snap.mode === 'junkyard'
                      ? 'Junk'
                      : snap.mode === 'gym'
                        ? 'Gym'
                        : snap.mode === 'graveyard'
                          ? 'Grave'
                          : snap.mode === 'boss_rush'
                            ? 'Rush'
                            : `D${snap.danger}`}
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
          {won && !isVsEnd && (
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
