import { CHARACTER_MAP, TIER_COLORS, WEAPON_MAP, WEAPON_SETS } from '../game/data';
import { HudSnapshot, PlayerSlotIndex, WeaponId } from '../game/types';
import { MelonPortrait } from './MelonPortrait';
import { WeaponIcon } from './WeaponIcon';

interface VsDraftOverlayProps {
  snap: HudSnapshot;
  onPickLevel: (slot: PlayerSlotIndex, choiceId: string) => void;
  onPickWeapon: (slot: PlayerSlotIndex, weaponId: WeaponId) => void;
}

export function VsDraftOverlay({ snap, onPickLevel, onPickWeapon }: VsDraftOverlayProps) {
  const isLevels = snap.phase === 'VS_DRAFT_LEVELS';
  const gridCols = 'grid-cols-2';

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-[#1b1410]/96 text-[#f5ecd7] p-4 select-none overflow-hidden">
      <div className="flex items-center justify-between border-b border-[#f5be41]/30 pb-3 mb-3 shrink-0">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-[#ffd166]">
            {isLevels ? 'VS Draft — 10 Tier III–IV Level-Ups' : 'VS Draft — Choose Tier IV Weapon'}
          </h1>
          <p className="text-xs text-[#d6c7a9] mt-0.5 tabular-nums">
            {snap.vsFormat === 'brawl' ? 'Free-for-All Brawl' : `${snap.vsFormat} Team Battle`} · {snap.vsMaxRounds} Rounds · 21× HP (+2000%) · Brotato Regen
          </p>
        </div>
        <div className="text-right text-xs font-mono text-[#ffd166] tabular-nums">
          {isLevels
            ? `${snap.players.filter((p) => p.vsDraftLevelsRemaining === 0).length} / ${snap.players.length} Ready`
            : `${snap.players.filter((p) => p.vsPickedWeapon).length} / ${snap.players.length} Ready`}
        </div>
      </div>

      <div className={`grid ${gridCols} gap-3 flex-1 min-h-0 overflow-hidden`}>
        {snap.players.map((p) => {
          const def = CHARACTER_MAP[p.characterId];
          const isTeamVs = snap.vsFormat !== 'brawl';
          const teamColor = isTeamVs ? (p.vsTeam === 0 ? '#fb7185' : '#38bdf8') : p.color;
          const teamLabel = isTeamVs ? (p.vsTeam === 0 ? 'Team Coral' : 'Team Cobalt') : `P${p.slot + 1}`;
          const done = isLevels ? p.vsDraftLevelsRemaining === 0 : p.vsPickedWeapon;

          return (
            <div
              key={p.slot}
              className="flex flex-col rounded-xl border bg-[#261e18] p-3 min-h-0 overflow-hidden"
              style={{ borderColor: done ? '#4ade80' : `${teamColor}88` }}
            >
              <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-white/10 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <MelonPortrait characterId={p.characterId} size={38} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-sm truncate" style={{ color: teamColor }}>
                        P{p.slot + 1} · {def.name}
                      </span>
                      <span className="text-[11px] font-semibold text-[#d6c7a9]">{teamLabel}</span>
                    </div>
                    <div className="text-[11px] font-mono text-[#c2b59b] tabular-nums">
                      {isLevels
                        ? done
                          ? 'All 10 levels drafted'
                          : `${p.vsDraftLevelsRemaining} picks left`
                        : done
                          ? 'Weapon locked in'
                          : def.isBrewster
                            ? 'Pick 1 of 4 Exclusive Potions'
                            : 'Pick 1 of 8 Tier IV weapons'}
                    </div>
                  </div>
                </div>
                {done && (
                  <span className="text-xs font-black text-[#4ade80] uppercase tracking-wider shrink-0">
                    Ready
                  </span>
                )}
              </div>

              {isLevels ? (
                done ? (
                  <div className="flex-1 flex items-center justify-center text-sm font-semibold text-[#4ade80]/80">
                    Waiting for other fighters...
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 flex-1 min-h-0 overflow-y-auto pr-0.5">
                    {p.levelUpChoices.map((ch) => {
                      const t = TIER_COLORS[ch.tier];
                      return (
                        <button
                          key={ch.id}
                          onClick={() => onPickLevel(p.slot, ch.id)}
                          className="text-left rounded-lg border p-2.5 flex flex-col justify-between transition-transform active:scale-[0.98] hover:brightness-110 cursor-pointer"
                          style={{ background: t.cardBg, borderColor: t.border }}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold text-xs text-white leading-tight">{ch.label}</span>
                            <span className="text-[10px] font-black font-mono shrink-0" style={{ color: t.text }}>
                              {t.label}
                            </span>
                          </div>
                          <div className="text-base font-black font-mono text-white/95 mt-1">{ch.displayValue}</div>
                        </button>
                      );
                    })}
                  </div>
                )
              ) : done ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center">
                  {p.weapons[0] && (
                    <div className="rounded-xl border-2 border-[#4ade80]/70 bg-[#1a1216] p-2.5 shadow-md">
                      <WeaponIcon id={p.weapons[0].id} size={56} />
                    </div>
                  )}
                  <span className="text-sm font-black text-[#4ade80]">
                    {p.weapons[0] ? WEAPON_MAP[p.weapons[0].id].name : def.name}
                  </span>
                  <span className="text-xs text-[#c2b59b]">Waiting for remaining fighters...</span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5 flex-1 min-h-0 overflow-y-auto pr-0.5">
                  {p.vsWeaponChoices.map((wid) => {
                    const w = WEAPON_MAP[wid];
                    const t4 = TIER_COLORS[4];
                    const setLabel = w.sets.map((s) => WEAPON_SETS[s].name).join(' · ');
                    return (
                      <button
                        key={wid}
                        onClick={() => onPickWeapon(p.slot, wid)}
                        className="text-left rounded-lg border p-2 flex items-center gap-2.5 transition-transform active:scale-[0.98] hover:brightness-110 cursor-pointer"
                        style={{ background: '#2b1822', borderColor: t4.border }}
                      >
                        <div className="rounded-lg bg-[#160d12] border border-[#ff8aa1]/30 p-1 shrink-0">
                          <WeaponIcon id={wid} size={38} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold text-xs text-[#ffe4ef] truncate">{w.name}</span>
                            <span className="text-[10px] font-black font-mono text-[#ff8aa1] shrink-0">IV</span>
                          </div>
                          <div className="text-[10px] text-[#e7b5c8] mt-0.5 truncate">{setLabel}</div>
                          <div className="text-[10px] font-mono text-[#f6d5a3] mt-0.5 tabular-nums">
                            {w.upgradePath[3].damage} dmg · {w.upgradePath[3].cooldown.toFixed(2)}s
                          </div>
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
