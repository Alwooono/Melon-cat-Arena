import { CHARACTER_MAP, FUN_ABILITY_MAP, TIER_COLORS } from '../game/data';
import { FunAbilityId, HudSnapshot, PlayerSlotIndex } from '../game/types';
import { FunAbilityIcon } from './FunAbilityIcon';
import { MelonPortrait } from './MelonPortrait';

interface CarnivalFunShopProps {
  snap: HudSnapshot;
  onPickFunAbility: (slot: PlayerSlotIndex, abilityId: FunAbilityId) => void;
  onNextRound: () => void;
}

export function CarnivalFunShop({ snap, onPickFunAbility, onNextRound }: CarnivalFunShopProps) {
  const winners = snap.players.filter((p) => p.vsIsRoundWinner);
  const allWinnersPicked = winners.every((p) => p.vsFunShopPicked);

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col text-[#fff7e2] p-4 select-none overflow-hidden"
      style={{
        background:
          'repeating-linear-gradient(90deg, #5e0d1d 0px, #5e0d1d 44px, #7b1428 44px, #7b1428 88px)',
      }}
    >
      {/* Golden Big Top Banner */}
      <div className="flex items-center justify-between rounded-xl border-2 border-[#f5be41] bg-[#2a0912]/92 px-5 py-3 mb-3 shrink-0 shadow-lg">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-[#ffd166]">
            The Grand Carnival Fun Shop
          </h1>
          <p className="text-xs text-[#ffe3a3] mt-0.5 tabular-nums">
            Round {snap.vsRound} / {snap.vsMaxRounds} Complete · Winners pick 1 Dash Ability (next round only) · No rerolls
          </p>
        </div>
        <button
          onClick={onNextRound}
          className={`px-5 py-2.5 rounded-lg font-black text-sm border-2 transition cursor-pointer ${
            allWinnersPicked
              ? 'bg-[#f5be41] text-[#2a0912] border-[#fff3c4] hover:brightness-105'
              : 'bg-[#4f1724] text-[#f5d08a] border-[#f5be41]/60 hover:bg-[#661e2f]'
          }`}
        >
          {allWinnersPicked ? `Start Round ${snap.vsRound + 1}` : `Skip & Start Round ${snap.vsRound + 1}`}
        </button>
      </div>

      {/* Player Ticket Columns */}
      <div className="grid grid-cols-2 gap-3 flex-1 min-h-0 overflow-hidden">
        {snap.players.map((p) => {
          const def = CHARACTER_MAP[p.characterId];
          const isWin = p.vsIsRoundWinner;
          return (
            <div
              key={p.slot}
              className={`flex flex-col rounded-xl border-2 p-3 min-h-0 overflow-hidden ${
                isWin ? 'bg-[#360d18]/92 border-[#f5be41]' : 'bg-[#1c0a10]/85 border-[#ffffff22]'
              }`}
            >
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#f5be41]/25 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <MelonPortrait characterId={p.characterId} size={36} />
                  <div className="min-w-0">
                    <div className="font-black text-sm truncate text-[#fff3c4]">
                      P{p.slot + 1} · {def.name}
                    </div>
                    <div className="text-[11px] font-mono text-[#ffd166]/85 tabular-nums">
                      Wins: {p.vsRoundWins} / {snap.vsMaxRounds}
                    </div>
                  </div>
                </div>
                <span
                  className={`text-xs font-black uppercase tracking-wider shrink-0 ${
                    isWin ? 'text-[#ffd166]' : 'text-[#c9a3ad]'
                  }`}
                >
                  {isWin ? (p.vsFunShopPicked ? 'Equipped' : 'Round Winner') : 'Next Time'}
                </span>
              </div>

              {!isWin ? (
                <div className="flex-1 flex items-center justify-center text-center text-sm text-[#e0bcc6]/80 px-4">
                  Only round winners draw a Carnival prize ticket. Get them in Round {snap.vsRound + 1}!
                </div>
              ) : p.vsFunShopPicked && p.funAbilityId ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center gap-2">
                  <div className="rounded-xl bg-[#fff6e0]/95 p-2.5 border-2 border-[#f5be41] shadow-lg">
                    <FunAbilityIcon id={p.funAbilityId} size={76} />
                  </div>
                  <span className="text-lg font-black text-[#ffd166]">
                    {FUN_ABILITY_MAP[p.funAbilityId].name}
                  </span>
                  <span className="text-xs text-[#ffe3a3]">
                    Replaces your Dash ({p.dashKey}) for Round {snap.vsRound + 1} only.
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2 flex-1 min-h-0 overflow-y-auto pr-0.5">
                  {p.vsFunShopOffers.map((aid) => {
                    const fa = FUN_ABILITY_MAP[aid];
                    const t = TIER_COLORS[fa.tier];
                    return (
                      <button
                        key={aid}
                        onClick={() => onPickFunAbility(p.slot, aid)}
                        className="text-left rounded-lg border-2 border-dashed p-2.5 flex items-center justify-between gap-3 bg-[#fff6e0] text-[#2b1016] hover:scale-[1.01] active:scale-[0.99] transition cursor-pointer shadow"
                        style={{ borderColor: fa.tier === 4 ? '#e11d48' : fa.tier === 3 ? '#7c3aed' : '#d97706' }}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="rounded-lg bg-[#2b1016]/8 border border-[#2b1016]/15 p-1 shrink-0">
                            <FunAbilityIcon id={aid} size={50} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-black text-sm">{fa.name}</span>
                              <span
                                className="text-[11px] font-black font-mono"
                                style={{ color: fa.tier === 4 ? '#be123c' : fa.tier === 3 ? '#6d28d9' : '#b45309' }}
                              >
                                {t.label}
                              </span>
                            </div>
                            <p className="text-xs text-[#542931] mt-0.5 leading-snug">{fa.detailDesc}</p>
                          </div>
                        </div>
                        <div className="text-right shrink-0 font-mono text-[11px] font-bold text-[#7c2d12] tabular-nums">
                          {fa.cooldown.toFixed(1)}s CD
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
