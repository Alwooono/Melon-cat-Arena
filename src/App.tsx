/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Music, Music2, Pause, Play, RotateCcw, Shield, Skull, Sprout, Volume2, VolumeX } from 'lucide-react';
import { CarnivalFunShop } from './components/CarnivalFunShop';
import { EndScreen } from './components/EndScreen';
import { SplitShopScreen } from './components/SplitShopScreen';
import { TitleScreen } from './components/TitleScreen';
import { VsDraftOverlay } from './components/VsDraftOverlay';
import { WeaponIcon } from './components/WeaponIcon';
import {
  ARENA_CONFIGS,
  CHARACTER_MAP,
  FUN_ABILITY_MAP,
  TIER_COLORS,
  getNecroGhostTitle,
  getNecroNextThreshold,
  getNecroSkeletonTitle,
} from './game/data';
import { MelonCatEngine } from './game/engine';
import { HudSnapshot } from './game/types';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<MelonCatEngine | null>(null);
  const [snap, setSnap] = useState<HudSnapshot | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new MelonCatEngine(canvas, (nextSnap) => {
      setSnap(nextSnap);
    });
    engineRef.current = engine;
    engine.startLoop();
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!snap || snap.phase !== 'PLAYING') return;
    const t = e.touches[0];
    if (t) engineRef.current?.setTouchStart(t.clientX, t.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!snap || snap.phase !== 'PLAYING') return;
    const t = e.touches[0];
    if (t) engineRef.current?.setTouchMove(t.clientX, t.clientY);
  };

  const handleTouchEnd = () => {
    engineRef.current?.setTouchEnd();
  };

  const bossPct =
    snap && snap.bossMaxHp > 0 ? Math.max(0, Math.min(100, (snap.bossHp / snap.bossMaxHp) * 100)) : 0;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#14171a] select-none">
      {/* Live Game Canvas */}
      <canvas
        ref={canvasRef}
        className="block w-full h-full touch-none"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      />

      {/* Brotato-Style Active Play HUD */}
      {snap && (snap.phase === 'PLAYING' || snap.phase === 'PAUSED') && (
        <header className="fixed top-0 inset-x-0 z-10 pointer-events-none px-3 sm:px-5 pt-2.5">
          <div className="max-w-[1320px] mx-auto flex items-start justify-between gap-3">
            {/* Left: Per-player compact HP + Shield + Individual Level/XP/Seeds bars */}
            <div className="flex flex-col gap-1.5 min-w-[200px] sm:min-w-[300px]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {snap.players.map((p) => {
                  const pct = Math.max(0, Math.min(100, (p.hp / Math.max(1, p.maxHp)) * 100));
                  const shieldPct = Math.max(
                    0,
                    Math.min(100, (p.shieldHp / Math.max(1, p.maxHp)) * 100)
                  );
                  const pXpPct = Math.max(0, Math.min(100, (p.xp / Math.max(1, p.xpToNext)) * 100));
                  return (
                    <div key={p.slot} className="flex flex-col gap-0.5">
                      <div
                        className={`relative h-5 rounded-md bg-[#121417]/92 border overflow-hidden shadow ${
                          p.alive ? '' : 'opacity-50'
                        }`}
                        style={{ borderColor: p.color }}
                      >
                        <div
                          className="h-full transition-[width] duration-100"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: p.alive ? '#e85a6f' : '#555b65',
                          }}
                        />
                        {p.alive && p.shieldHp > 0 && (
                          <div
                            className="absolute inset-y-0 left-0 bg-[#63c8ff]/55 border-r border-[#b7e7ff] transition-[width] duration-100"
                            style={{ width: `${shieldPct}%` }}
                          />
                        )}
                        <div className="absolute inset-0 flex items-center justify-between px-1.5 text-[10px] font-bold text-white drop-shadow">
                          <span className="font-mono-num" style={{ color: p.color }}>
                            {p.label}
                          </span>
                          <span className="font-mono-num inline-flex items-center gap-0.5">
                            {p.alive ? (
                              <>
                                {p.hp}/{p.maxHp}
                                {p.shieldHp > 0 && (
                                  <span className="text-[#9be4ff] ml-0.5 inline-flex items-center">
                                    <Shield size={8} className="mr-0.5" />+{p.shieldHp}
                                  </span>
                                )}
                                {(p.mechStage ?? 0) >= 3 && (
                                  <span
                                    className={`ml-1 text-[9px] font-mono-num font-bold ${
                                      p.skyFlightActive
                                        ? 'text-[#ffe066]'
                                        : p.skyFlightReady
                                          ? 'text-[#7ce85b]'
                                          : 'text-[#9ea5b0]'
                                    }`}
                                  >
                                    {p.skyFlightActive
                                      ? `SKY ${Math.ceil(p.skyFlightTimer ?? 0)}s`
                                      : p.skyFlightReady
                                        ? 'FLY'
                                        : 'USED'}
                                  </span>
                                )}
                                {(p.gymStage ?? 0) > 0 && (
                                  <span className="ml-1 text-[9px] font-mono-num font-bold text-[#fbbf24]">
                                    M{p.gymStage}
                                  </span>
                                )}
                              </>
                            ) : (
                              'KO'
                            )}
                          </span>
                        </div>
                      </div>
                      {/* Individual per-player XP + Level + Seeds strip */}
                      <div className="relative h-3.5 rounded bg-[#121417]/92 border border-[#323842] overflow-hidden shadow">
                        <div
                          className="h-full bg-gradient-to-r from-[#50c844] to-[#8cf56c] transition-[width] duration-100"
                          style={{ width: `${pXpPct}%` }}
                        />
                        <div className="absolute inset-0 flex items-center justify-between px-1.5 text-[8.5px] font-bold font-mono-num text-[#f3f2ee] drop-shadow">
                          <span>
                            {snap.mode === 'vs'
                              ? `W${p.vsRoundWins}`
                              : `LV${p.level}`}
                          </span>
                          <span className="text-[#f5be41] inline-flex items-center gap-0.5 truncate max-w-[110px]">
                            {snap.mode === 'vs' ? (
                              p.funAbilityId ? FUN_ABILITY_MAP[p.funAbilityId].name : `Dash ${p.dashKey}`
                            ) : (
                              <>
                                <Sprout size={8} />
                                {p.seeds}
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Center: Classic Big Brotato Wave Timer */}
            <div className="flex flex-col items-center leading-none pt-0.5">
              <div className="text-[11px] font-bold text-[#d5dce6] tracking-wide font-mono-num drop-shadow">
                {snap.mode === 'blob_madness' ? (
                  <>
                    <span className="text-[#ff87c6]">BLOB MADNESS</span>{' '}
                    {snap.isEndless ? `ENDLESS W${snap.wave}` : `W${snap.wave}/${snap.maxWaves}`}
                  </>
                ) : snap.mode === 'mirror_arena' ? (
                  <>
                    <span className="text-[#8cf5ff]">MIRROR ARENA</span>{' '}
                    {snap.isEndless ? `ENDLESS W${snap.wave}` : `W${snap.wave}/${snap.maxWaves}`}
                  </>
                ) : snap.mode === 'junkyard' ? (
                  <>
                    <span className="text-[#f5be41]">THE JUNKYARD</span>{' '}
                    {snap.isEndless ? `ENDLESS W${snap.wave}` : `W${snap.wave}/${snap.maxWaves}`}
                  </>
                ) : snap.mode === 'gym' ? (
                  <>
                    <span className="text-[#ff8a8a]">THE GYM</span>{' '}
                    {snap.isEndless ? `ENDLESS W${snap.wave}` : `W${snap.wave}/${snap.maxWaves}`}
                  </>
                ) : snap.mode === 'graveyard' ? (
                  <>
                    <span className="text-[#3ee89b]">THE GRAVEYARD</span>{' '}
                    {snap.isEndless ? `ENDLESS W${snap.wave}` : `W${snap.wave}/${snap.maxWaves}`}
                  </>
                ) : snap.mode === 'vs' ? (
                  <>
                    <span className="text-[#d8b4fe]">VS COLOSSEUM</span>{' '}
                    R{snap.vsRound}/{snap.vsMaxRounds} · {snap.vsFormat === 'brawl' ? 'BRAWL' : snap.vsFormat.toUpperCase()}
                  </>
                ) : (
                  <>
                    {snap.isEndless ? `ENDLESS W${snap.wave}` : `WAVE ${snap.wave}/${snap.maxWaves}`} · D
                    {snap.danger} · {ARENA_CONFIGS[snap.arenaShape].name}
                  </>
                )}
                {snap.isBossWave && (
                  <span className="ml-1.5 text-[#ff6b7f]">· BOSS DUEL</span>
                )}
              </div>
              <div
                className={`font-display font-bold font-mono-num text-3xl sm:text-4xl leading-none drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] ${
                  snap.waveTimeLeft <= 5 ? 'text-[#f46868]' : 'text-[#f3f2ee]'
                }`}
              >
                {Math.ceil(snap.waveTimeLeft)}
              </div>
            </div>

            {/* Right: Solo Seeds + Independent Music / SFX / Pause */}
            <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
              {snap.players.length === 1 && (
                <div className="flex flex-col items-end mr-1">
                  <div className="inline-flex items-center gap-1 font-mono-num font-bold text-[#f5be41] text-lg leading-none drop-shadow">
                    <Sprout size={17} />
                    {snap.players[0].seeds}
                  </div>
                  {snap.players[0].bagSeeds > 0 && (
                    <div className="text-[10px] font-mono-num text-[#d9c48a] mt-0.5">
                      +{snap.players[0].bagSeeds} bag
                    </div>
                  )}
                </div>
              )}

              <button
                onClick={() => engineRef.current?.toggleMusicMute()}
                className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center cursor-pointer transition-colors ${
                  snap.save.musicMuted
                    ? 'bg-[#171a1f]/90 border-[#343940] text-[#707885]'
                    : 'bg-[#1d232c]/92 border-[#454d59] text-[#8fd3ff] hover:bg-[#27303d]'
                }`}
                aria-label={snap.save.musicMuted ? 'Unmute music' : 'Mute music'}
                title={snap.save.musicMuted ? 'Unmute Music' : 'Mute Music'}
              >
                {snap.save.musicMuted ? <Music size={15} className="opacity-50" /> : <Music2 size={15} />}
              </button>

              <button
                onClick={() => engineRef.current?.toggleSfxMute()}
                className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center cursor-pointer transition-colors ${
                  snap.save.sfxMuted
                    ? 'bg-[#171a1f]/90 border-[#343940] text-[#707885]'
                    : 'bg-[#1d232c]/92 border-[#454d59] text-[#e4e6ea] hover:bg-[#27303d]'
                }`}
                aria-label={snap.save.sfxMuted ? 'Unmute SFX' : 'Mute SFX'}
                title={snap.save.sfxMuted ? 'Unmute SFX' : 'Mute SFX'}
              >
                {snap.save.sfxMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>

              <button
                onClick={() =>
                  snap.phase === 'PAUSED'
                    ? engineRef.current?.resume()
                    : engineRef.current?.pause()
                }
                className="w-9 h-9 rounded-lg bg-[#1d232c]/92 border border-[#454d59] text-[#e4e6ea] hover:bg-[#27303d] inline-flex items-center justify-center cursor-pointer"
                aria-label={snap.phase === 'PAUSED' ? 'Resume' : 'Pause'}
              >
                {snap.phase === 'PAUSED' ? <Play size={16} /> : <Pause size={16} />}
              </button>
            </div>
          </div>

          {/* Prominent Top-of-Screen Boss / Elite Health Bar */}
          {snap.bossMaxHp > 0 && (
            <div className="max-w-2xl mx-auto mt-2.5 bg-[#121015]/92 border-2 border-[#f5be41]/75 rounded-xl px-3.5 py-2 shadow-[0_10px_28px_rgba(0,0,0,0.65)]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1">
                <div className="flex items-center gap-2 min-w-0">
                  <Skull size={15} className="text-[#ff6b7f] shrink-0" />
                  <span className="font-display font-bold text-sm sm:text-base text-[#ffe299] truncate">
                    {snap.bossName}
                  </span>
                  <span className="text-[10px] font-mono-num font-bold text-[#ff8a9b]">
                    {snap.mode === 'blob_madness'
                      ? 'BLOB'
                      : snap.mode === 'mirror_arena'
                        ? 'GLASS'
                        : snap.mode === 'junkyard'
                          ? 'JUNK'
                          : snap.mode === 'gym'
                            ? 'GYM'
                            : snap.mode === 'graveyard'
                              ? 'GRAVE'
                              : snap.mode === 'boss_rush'
                                ? 'RUSH'
                                : `D${snap.danger}`}
                  </span>
                  {snap.bossPhase >= 2 && (
                    <span
                      className={`text-[10px] font-mono-num font-bold ${
                        snap.bossPhase === 3 ? 'text-[#ff4d6d]' : 'text-[#ffaa33]'
                      }`}
                    >
                      · {snap.bossPhase === 3 ? 'PHASE III APEX' : 'PHASE II ENRAGED'}
                    </span>
                  )}
                  {snap.bossShieldActive && (
                    <span className="text-[10px] font-mono-num font-bold text-[#fbbf24]">
                      · SHIELDED
                    </span>
                  )}
                  {snap.bossAttackLabel && (
                    <span className="text-[11px] font-semibold text-[#ffd166] hidden sm:inline">
                      · {snap.bossAttackLabel}
                    </span>
                  )}
                </div>
                <span className="font-mono-num font-bold text-[#f3f2ee] text-xs sm:text-sm">
                  {snap.bossHp.toLocaleString()} / {snap.bossMaxHp.toLocaleString()}
                </span>
              </div>
              <div className="h-4 rounded-md bg-[#23161b] border border-[#ff6b7f]/55 overflow-hidden relative">
                <div
                  className="h-full bg-gradient-to-r from-[#b8203b] via-[#ef4158] to-[#ff7d6b] transition-[width] duration-100"
                  style={{ width: `${bossPct}%` }}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-white/18 to-transparent pointer-events-none" />
              </div>
            </div>
          )}
        </header>
      )}

      {/* Subtle Bottom Weapon Strip (Solo Player) */}
      {snap &&
        snap.phase === 'PLAYING' &&
        snap.players.length === 1 &&
        snap.players[0].weapons.length > 0 && (
          <div className="fixed bottom-2.5 left-1/2 -translate-x-1/2 z-10 pointer-events-none hidden sm:flex items-center gap-1.5">
            {snap.players[0].weapons.map((w) => {
              const tier = TIER_COLORS[w.tier];
              return (
                <div
                  key={w.uid}
                  className="w-9 h-9 rounded-lg bg-[#17191c]/92 border-2 flex items-center justify-center shadow"
                  style={{ borderColor: tier.border }}
                >
                  <WeaponIcon id={w.id} tier={w.tier} size={25} />
                </div>
              );
            })}
          </div>
        )}

      {/* Necromancer Side Mastery Bars & Private Souls Counter */}
      {snap &&
        (snap.phase === 'PLAYING' || snap.phase === 'PAUSED') &&
        snap.players.some((p) => CHARACTER_MAP[p.characterId]?.isNecromancer) && (
          <aside className="fixed right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-10 pointer-events-none flex flex-col gap-2">
            {snap.players
              .filter((p) => CHARACTER_MAP[p.characterId]?.isNecromancer)
              .map((p) => {
                const skLv = p.skullMasteryLv ?? 1;
                const scLv = p.scytheMasteryLv ?? 1;
                const skSum = p.skullTierSum ?? 0;
                const scSum = p.scytheTierSum ?? 0;
                const skNext = getNecroNextThreshold(skLv);
                const scNext = getNecroNextThreshold(scLv);
                const skPct = skLv >= 6 ? 100 : Math.min(100, (skSum / Math.max(1, skNext)) * 100);
                const scPct = scLv >= 6 ? 100 : Math.min(100, (scSum / Math.max(1, scNext)) * 100);
                const activeCost =
                  p.necroFamily === 'scythe'
                    ? (p.scytheSummonCost ?? 5)
                    : (p.skullSummonCost ?? 4);
                const canSummon = (p.necroFamily !== null || snap.mode === 'vs') && (p.souls ?? 0) >= activeCost;
                return (
                  <div
                    key={p.slot}
                    className="w-[152px] sm:w-[172px] rounded-xl bg-[#161a1e]/92 border border-[#2e3438] p-2.5 shadow-[0_8px_22px_rgba(0,0,0,0.5)] flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-1 border-b border-[#252d30] pb-1.5">
                      <span className="font-mono-num text-[10px] font-bold" style={{ color: p.color }}>
                        {snap.players.length > 1 ? `${p.label} ` : ''}SOULS
                        {snap.mode === 'vs' ? ' · LV3+' : ''}
                      </span>
                      <span className="font-mono-num text-base font-bold text-[#3ee89b] leading-none">
                        {p.souls ?? 0}
                      </span>
                    </div>

                    {/* Skull / Spectral Ghost 6-Level Mastery Bar */}
                    <div className={`flex flex-col gap-0.5 ${p.necroFamily === 'scythe' ? 'opacity-45' : ''}`}>
                      <div className="flex items-center justify-between text-[9.5px] font-mono-num">
                        <span className="text-[#9cf6d9] font-bold">SKULL · LV{skLv}</span>
                        <span className="text-[#c9c2b2]">
                          {skLv >= 6 ? 'MAX' : `${skSum}/${skNext}`}
                        </span>
                      </div>
                      <div className="h-2.5 rounded-sm bg-[#0f1316] border border-[#2e3438] overflow-hidden grid grid-cols-6 gap-px p-px">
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
                      <div className="flex items-center justify-between text-[9px] font-mono-num text-[#9ba6aa]">
                        <span className="truncate max-w-[104px]">{getNecroGhostTitle(skLv)}</span>
                        <span className="text-[#9cf6d9]">{p.skullSummonCost ?? 4}S</span>
                      </div>
                    </div>

                    {/* Scythe / Skeleton Warrior 6-Level Mastery Bar */}
                    <div className={`flex flex-col gap-0.5 ${p.necroFamily === 'skull' ? 'opacity-45' : ''}`}>
                      <div className="flex items-center justify-between text-[9.5px] font-mono-num">
                        <span className="text-[#e6dfd1] font-bold">SCYTHE · LV{scLv}</span>
                        <span className="text-[#c9c2b2]">
                          {scLv >= 6 ? 'MAX' : `${scSum}/${scNext}`}
                        </span>
                      </div>
                      <div className="h-2.5 rounded-sm bg-[#0f1316] border border-[#2e3438] overflow-hidden grid grid-cols-6 gap-px p-px">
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
                      <div className="flex items-center justify-between text-[9px] font-mono-num text-[#9ba6aa]">
                        <span className="truncate max-w-[104px]">{getNecroSkeletonTitle(scLv)}</span>
                        <span className="text-[#c9c2b2]">{p.scytheSummonCost ?? 5}S</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[9.5px] font-mono-num border-t border-[#252d30] pt-1 text-[#c9c2b2]">
                      <span>
                        {p.activeSummonCount ?? 0}/{p.necroSummonCap ?? 3} MINIONS
                      </span>
                      <span className={canSummon ? 'text-[#3ee89b] font-bold' : 'text-[#6c767b]'}>
                        {p.dashKey} · {activeCost}S
                      </span>
                    </div>
                  </div>
                );
              })}
          </aside>
        )}

      {/* Mobile Dash / Summon Button (P1) */}
      {snap && snap.phase === 'PLAYING' && snap.players.length === 1 && (
        <button
          onClick={() => engineRef.current?.triggerDash()}
          className={`fixed bottom-5 right-5 z-10 sm:hidden w-14 h-14 rounded-full bg-[#1a1d21]/92 border-2 text-[#f3f2ee] font-display font-bold text-xs shadow-lg active:scale-95 transition-transform ${
            CHARACTER_MAP[snap.players[0].characterId]?.isNecromancer
              ? 'border-[#3ee89b]'
              : 'border-[#7ce85b]'
          }`}
          style={{ opacity: snap.players[0].dashReadyPct >= 1 ? 1 : 0.55 }}
        >
          {CHARACTER_MAP[snap.players[0].characterId]?.isNecromancer ? 'Summon' : 'Dash'}
        </button>
      )}

      {/* Toast Announcement */}
      {snap && snap.toastText && (
        <div className="fixed top-28 left-1/2 -translate-x-1/2 z-40 pointer-events-none animate-pop-in">
          <div className="px-4 py-2 rounded-lg bg-[#1a1d21]/96 border border-[#7ce85b]/60 text-[#f3f2ee] font-display font-semibold text-sm shadow-xl whitespace-nowrap">
            {snap.toastText}
          </div>
        </div>
      )}

      {/* Brotato-Style Multiplayer Lobby */}
      {snap && snap.phase === 'TITLE' && (
        <TitleScreen
          lobby={snap.lobby}
          save={snap.save}
          activeSaveSlot={snap.activeSaveSlot}
          saveSlotSummaries={snap.saveSlotSummaries}
          onSwitchSaveSlot={(slot) => engineRef.current?.switchSaveSlot(slot)}
          onSetPlayerCount={(c) => engineRef.current?.setPlayerCount(c)}
          onSetDanger={(d) => engineRef.current?.setDanger(d)}
          onSetMode={(m) => engineRef.current?.setMode(m)}
          onSetVsFormat={(f) => engineRef.current?.setVsFormat(f)}
          onSetVsCustomTeam={(slot, team) => engineRef.current?.setVsCustomTeam(slot, team)}
          onResumeRun={() => engineRef.current?.resumeSavedRun()}
          onSetSlotCharacter={(slot, cid) => engineRef.current?.setSlotCharacter(slot, cid)}
          onSetSlotWeapon={(slot, wid) => engineRef.current?.setSlotWeapon(slot, wid)}
          onStart={() => engineRef.current?.startGame()}
          onToggleMusicMute={() => engineRef.current?.toggleMusicMute()}
          onToggleSfxMute={() => engineRef.current?.toggleSfxMute()}
          onResetProgress={() => engineRef.current?.resetProgress()}
        />
      )}

      {/* Pause Modal with Active Keybinds */}
      {snap && snap.phase === 'PAUSED' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#121417]/82 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#1a1d21] border border-[#3a4048] rounded-2xl p-6 text-center shadow-2xl animate-pop-in">
            <h2 className="font-display text-2xl font-bold text-[#f3f2ee]">Paused</h2>
            <p className="text-xs text-[#9ea5b0] mt-1 font-mono-num">
              Wave {snap.wave}/{snap.maxWaves} ·{' '}
              {snap.mode === 'blob_madness'
                ? 'Blob Madness'
                : snap.mode === 'mirror_arena'
                  ? 'Mirror Arena'
                  : snap.mode === 'junkyard'
                    ? 'The Junkyard'
                    : snap.mode === 'gym'
                      ? 'The Gym'
                      : snap.mode === 'graveyard'
                        ? 'The Graveyard'
                        : `Danger ${snap.danger}`}{' '}
              · Kills {snap.totalKills}
            </p>

            <div className="mt-4 bg-[#141619] border border-[#2c3036] rounded-lg p-3 text-left flex flex-col gap-1.5">
              {snap.players.map((p) => (
                <div key={p.slot} className="flex items-center justify-between text-xs font-mono-num">
                  <span style={{ color: p.color }} className="font-bold">
                    {p.label} {CHARACTER_MAP[p.characterId].name}
                  </span>
                  <span className="text-[#a6adb8]">
                    {p.moveKeys} · {p.dashKey}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2 mt-5">
              <button
                onClick={() => engineRef.current?.resume()}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#7ce85b] hover:bg-[#8ef06f] text-[#111610] font-display font-bold text-base cursor-pointer"
              >
                <Play size={16} fill="currentColor" />
                Resume
              </button>
              {snap.mode !== 'vs' && (
                <button
                  onClick={() => engineRef.current?.saveAndLeaveRun()}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#f5be41] hover:bg-[#ffd06b] text-[#1a1408] font-display font-bold text-sm cursor-pointer"
                >
                  Save &amp; Leave
                </button>
              )}
              <button
                onClick={() => engineRef.current?.startGame()}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#252a30] hover:bg-[#313740] border border-[#3d444d] text-[#f3f2ee] font-semibold text-sm cursor-pointer"
              >
                <RotateCcw size={15} />
                Restart Run
              </button>
              <button
                onClick={() => engineRef.current?.returnToTitle()}
                className="w-full py-2 px-4 rounded-lg bg-transparent hover:bg-white/5 text-[#9ea5b0] font-semibold text-sm cursor-pointer"
              >
                Back to Lobby
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Non-Blocking Side-by-Side Split Level-Up & Shop */}
      {snap && snap.phase === 'BETWEEN_WAVES' && (
        <SplitShopScreen
          snap={snap}
          onChooseLevelUp={(slot, id) => engineRef.current?.chooseLevelUp(slot, id)}
          onRerollLevelUp={(slot) => engineRef.current?.rerollLevelUp(slot)}
          onBuy={(slot, uid) => engineRef.current?.buyOffer(slot, uid)}
          onToggleLock={(slot, uid) => engineRef.current?.toggleLockOffer(slot, uid)}
          onToggleBan={(slot, uid) => engineRef.current?.toggleBanOffer(slot, uid)}
          onRerollShop={(slot) => engineRef.current?.rerollShop(slot)}
          onCombine={(slot, uid) => engineRef.current?.combineWeapon(slot, uid)}
          onSell={(slot, uid) => engineRef.current?.sellWeapon(slot, uid)}
          onNextWave={() => engineRef.current?.startNextWave()}
        />
      )}

      {/* VS Mode Simultaneous Draft Overlays */}
      {snap && (snap.phase === 'VS_DRAFT_LEVELS' || snap.phase === 'VS_DRAFT_WEAPON') && (
        <VsDraftOverlay
          snap={snap}
          onPickLevel={(slot, id) => engineRef.current?.pickVsDraftLevel(slot, id)}
          onPickWeapon={(slot, wid) => engineRef.current?.pickVsWeapon(slot, wid)}
        />
      )}

      {/* Carnival Fun Shop (VS Winners Only) */}
      {snap && snap.phase === 'VS_CARNIVAL_SHOP' && (
        <CarnivalFunShop
          snap={snap}
          onPickFunAbility={(slot, aid) => engineRef.current?.pickVsFunAbility(slot, aid)}
          onNextRound={() => engineRef.current?.startNextVsRound()}
        />
      )}

      {/* Victory / Defeat / VS Match End Screen */}
      {snap && (snap.phase === 'VICTORY' || snap.phase === 'GAME_OVER' || snap.phase === 'VS_END') && (
        <EndScreen
          snap={snap}
          onPlayAgain={() => engineRef.current?.startGame()}
          onContinueEndless={() => engineRef.current?.continueEndless()}
          onSelectCharacters={() => engineRef.current?.returnToTitle()}
        />
      )}
    </div>
  );
}
