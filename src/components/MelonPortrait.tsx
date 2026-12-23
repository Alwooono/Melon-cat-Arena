import { CHARACTER_MAP, PLAYER_IMAGE_SRC } from '../game/data';
import { CharacterId } from '../game/types';

interface MelonPortraitProps {
  characterId: CharacterId;
  size?: number;
  locked?: boolean;
  className?: string;
}

export function MelonPortrait({ characterId, size = 64, locked = false, className = '' }: MelonPortraitProps) {
  const char = CHARACTER_MAP[characterId];
  const acc = char.accessory;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size * 1.1 }}
    >
      {!locked && acc.badgeType !== 'none' && (
        <svg
          viewBox="0 0 64 32"
          className="absolute -top-[18%] left-0 w-full h-[46%] pointer-events-none z-10 overflow-visible"
          aria-hidden="true"
        >
          {acc.badgeType === 'ranger' && (
            <g>
              <path d="M14 25 Q32 6 50 25 Z" fill="#46729c" stroke="#1b1d18" strokeWidth="2.2" strokeLinejoin="round" />
              <rect x="26" y="21" width="24" height="5" rx="2.5" fill="#2b4d6e" stroke="#1b1d18" strokeWidth="2" />
            </g>
          )}
          {acc.badgeType === 'tank_basic' && (
            <g>
              <path d="M15 25 Q32 5 49 25 Z" fill="#6b7a61" stroke="#1b1d18" strokeWidth="2.4" strokeLinejoin="round" />
              <rect x="28" y="8" width="8" height="14" rx="2" fill="#b4bfaa" stroke="#1b1d18" strokeWidth="1.8" />
            </g>
          )}
          {acc.badgeType === 'scout' && (
            <g>
              <ellipse cx="26" cy="17" rx="9" ry="5" transform="rotate(-24 26 17)" fill="#4ed67a" stroke="#1b1d18" strokeWidth="2" />
              <circle cx="38" cy="15" r="6" fill="#26332c" stroke="#f5be41" strokeWidth="2" />
              <polygon points="38,10 40,15 38,20 36,15" fill="#ff6b6b" />
            </g>
          )}
          {acc.badgeType === 'bomber' && (
            <>
              <path d="M32 22 Q36 9 43 7" fill="none" stroke="#c9a980" strokeWidth="3" strokeLinecap="round" />
              <circle cx="44" cy="7" r="4" fill="#ff5d73" />
              <circle cx="44" cy="7" r="2" fill="#ffe082" />
            </>
          )}
          {acc.badgeType === 'knight' && (
            <>
              <ellipse cx="32" cy="8" rx="4.5" ry="7" fill="#f24b6a" stroke="#1b1d18" strokeWidth="2" />
              <path d="M16 25 Q32 6 48 25 Z" fill="#b4c5d6" stroke="#1b1d18" strokeWidth="2.5" strokeLinejoin="round" />
            </>
          )}
          {acc.badgeType === 'wizard' && (
            <>
              <path d="M14 26 L32 2 L50 26 Z" fill="#7e48bf" stroke="#1b1d18" strokeWidth="2.5" strokeLinejoin="round" />
              <rect x="10" y="24" width="44" height="5" rx="2.5" fill="#f5be41" stroke="#1b1d18" strokeWidth="2" />
            </>
          )}
          {acc.badgeType === 'leaf' && (
            <>
              <ellipse cx="24" cy="18" rx="8" ry="4.5" transform="rotate(-28 24 18)" fill="#5ee072" stroke="#1b1d18" strokeWidth="2" />
              <ellipse cx="40" cy="18" rx="8" ry="4.5" transform="rotate(28 40 18)" fill="#5ee072" stroke="#1b1d18" strokeWidth="2" />
            </>
          )}
          {acc.badgeType === 'crown' && (
            <path
              d="M18 25 L15 9 L26 17 L32 6 L38 17 L49 9 L46 25 Z"
              fill="#f5be41"
              stroke="#1b1d18"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          )}
          {acc.badgeType === 'halo' && (
            <ellipse cx="32" cy="14" rx="17" ry="5" fill="none" stroke="#7be8ff" strokeWidth="4" />
          )}
          {acc.badgeType === 'frost' && (
            <path d="M22 25 L26 9 L32 18 L38 7 L42 25 Z" fill="#9cf2ff" stroke="#1b4859" strokeWidth="2" />
          )}
          {acc.badgeType === 'vampire' && (
            <path d="M16 25 L12 10 L26 19 L38 19 L52 10 L48 25 Z" fill="#2c1d24" stroke="#d94862" strokeWidth="2" />
          )}
          {acc.badgeType === 'hoarder' && (
            <rect x="18" y="10" width="28" height="15" rx="4" fill="#c98536" stroke="#1b1d18" strokeWidth="2.2" />
          )}
          {acc.badgeType === 'twin' && (
            <>
              <circle cx="23" cy="16" r="5" fill="#a2f578" stroke="#1b1d18" strokeWidth="2" />
              <circle cx="41" cy="16" r="5" fill="#a2f578" stroke="#1b1d18" strokeWidth="2" />
            </>
          )}
          {acc.badgeType === 'pacifist' && (
            <circle cx="32" cy="16" r="6" fill="#fff099" stroke="#538f48" strokeWidth="2.5" />
          )}
          {acc.badgeType === 'glass' && (
            <polygon points="32,6 42,20 32,26 22,20" fill="#9cf0ff" stroke="#1c3b47" strokeWidth="2" />
          )}
          {acc.badgeType === 'mega' && (
            <>
              <path d="M12 24 L20 7 L32 14 L44 7 L52 24 Z" fill="#f5be41" stroke="#1b1d18" strokeWidth="2.5" strokeLinejoin="round" />
              <circle cx="32" cy="18" r="3" fill="#ff5c72" />
            </>
          )}
          {acc.badgeType === 'mini' && (
            <>
              <circle cx="32" cy="13" r="4.5" fill="#9cf0ff" stroke="#1b1d18" strokeWidth="1.8" />
              <path d="M23 18 Q32 23 41 18" fill="none" stroke="#a2f578" strokeWidth="2.5" strokeLinecap="round" />
            </>
          )}
          {acc.badgeType === 'cage' && (
            <g stroke="#d4d9e2" strokeWidth="2.2" fill="none">
              <rect x="17" y="8" width="30" height="17" rx="2" fill="#2e343d" fillOpacity="0.65" />
              <line x1="25" y1="8" x2="25" y2="25" />
              <line x1="32" y1="8" x2="32" y2="25" />
              <line x1="39" y1="8" x2="39" y2="25" />
            </g>
          )}
          {acc.badgeType === 'meadow' && (
            <>
              <ellipse cx="22" cy="18" rx="9" ry="5" transform="rotate(-18 22 18)" fill="#59c955" stroke="#1b1d18" strokeWidth="2" />
              <ellipse cx="42" cy="18" rx="9" ry="5" transform="rotate(18 42 18)" fill="#59c955" stroke="#1b1d18" strokeWidth="2" />
              <circle cx="32" cy="13" r="5" fill="#fff082" stroke="#1b1d18" strokeWidth="1.8" />
              <circle cx="32" cy="13" r="2" fill="#f28c28" />
            </>
          )}
          {acc.badgeType === 'corridor' && (
            <g>
              <rect x="10" y="13" width="44" height="11" rx="3" fill="#4f5866" stroke="#1b1d18" strokeWidth="2.2" />
              <line x1="15" y1="18.5" x2="49" y2="18.5" stroke="#f5be41" strokeWidth="2" strokeDasharray="5 4" />
            </g>
          )}
          {acc.badgeType === 'circle' && (
            <g>
              <circle cx="32" cy="15" r="9" fill="none" stroke="#ff9d5c" strokeWidth="3.5" />
              <circle cx="32" cy="15" r="4" fill="#ffe1a8" stroke="#1b1d18" strokeWidth="1.5" />
            </g>
          )}
          {acc.badgeType === 'pillars' && (
            <g stroke="#1b1d18" strokeWidth="2">
              <rect x="16" y="8" width="10" height="17" rx="1.5" fill="#b87e48" />
              <rect x="38" y="8" width="10" height="17" rx="1.5" fill="#b87e48" />
              <path d="M14 9 Q21 3 28 9" fill="#6ee755" />
              <path d="M36 9 Q43 3 50 9" fill="#6ee755" />
            </g>
          )}
          {acc.badgeType === 'magnet' && (
            <path
              d="M21 8 L21 17 A11 11 0 0 0 43 17 L43 8"
              fill="none"
              stroke="#ff5c72"
              strokeWidth="6"
              strokeLinecap="butt"
            />
          )}
          {acc.badgeType === 'crit' && (
            <g>
              <circle cx="32" cy="15" r="9" fill="none" stroke="#ffd166" strokeWidth="2.5" />
              <line x1="32" y1="3" x2="32" y2="27" stroke="#ffd166" strokeWidth="2" />
              <line x1="20" y1="15" x2="44" y2="15" stroke="#ffd166" strokeWidth="2" />
              <circle cx="32" cy="15" r="2.2" fill="#ff5c72" />
            </g>
          )}
          {acc.badgeType === 'tank' && (
            <g stroke="#1b1d18" strokeWidth="2.2">
              <path d="M18 25 L18 11 L32 6 L46 11 L46 25 Z" fill="#63bfff" fillOpacity="0.88" />
              <line x1="32" y1="6" x2="32" y2="25" stroke="#e8f7ff" strokeWidth="2" />
            </g>
          )}
          {acc.badgeType === 'thorns' && (
            <path
              d="M14 25 L19 10 L26 20 L32 6 L38 20 L45 10 L50 25 Z"
              fill="#469e50"
              stroke="#1b1d18"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          )}
          {acc.badgeType === 'alchemist' && (
            <g stroke="#1b1d18" strokeWidth="2">
              <path d="M26 7 L38 7 L36 13 L45 24 Q45 26 42 26 L22 26 Q19 26 19 24 L28 13 Z" fill="#c385ff" />
              <circle cx="30" cy="20" r="2" fill="#e9ff87" stroke="none" />
              <circle cx="36" cy="18" r="1.5" fill="#e9ff87" stroke="none" />
            </g>
          )}
          {acc.badgeType === 'splash' && (
            <g>
              <path d="M32 5 Q42 16 42 21 A10 10 0 0 1 22 21 Q22 16 32 5 Z" fill="#5cc4ff" stroke="#1b1d18" strokeWidth="2.2" />
              <ellipse cx="29" cy="19" rx="2.2" ry="3.5" fill="#d8f6ff" />
            </g>
          )}
          {acc.badgeType === 'time' && (
            <g stroke="#1b1d18" strokeWidth="2">
              <circle cx="32" cy="15" r="10" fill="#f5be41" />
              <circle cx="32" cy="15" r="7" fill="#fff7db" stroke="none" />
              <line x1="32" y1="15" x2="32" y2="10" stroke="#1b1d18" strokeWidth="2" strokeLinecap="round" />
              <line x1="32" y1="15" x2="36" y2="15" stroke="#ff5c72" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}
          {acc.badgeType === 'ring' && (
            <g>
              <ellipse cx="32" cy="16" rx="16" ry="5.5" fill="none" stroke="#ffd166" strokeWidth="3" />
              <circle cx="17" cy="16" r="3" fill="#7ce85b" stroke="#1b1d18" strokeWidth="1.5" />
              <circle cx="47" cy="16" r="3" fill="#63bfff" stroke="#1b1d18" strokeWidth="1.5" />
            </g>
          )}
          {acc.badgeType === 'chaos' && (
            <g>
              <polygon points="32,4 36,13 46,12 39,19 42,27 32,22 22,27 25,19 18,12 28,13" fill="#ff5c72" stroke="#1b1d18" strokeWidth="2" strokeLinejoin="round" />
              <circle cx="32" cy="17" r="3" fill="#f5be41" />
            </g>
          )}
          {acc.badgeType === 'architect' && (
            <g stroke="#1b1d18" strokeWidth="2">
              <rect x="14" y="14" width="36" height="12" rx="3" fill="#45d9c6" />
              <rect x="24" y="6" width="16" height="10" rx="2" fill="#f5be41" />
              <circle cx="32" cy="20" r="3" fill="#ffffff" stroke="none" />
            </g>
          )}
          {acc.badgeType === 'wrench' && (
            <path d="M18 14 A10 10 0 0 1 36 10 L46 24 L40 27 L31 16 A6 6 0 0 1 20 18 Z" fill="#45d9c6" stroke="#1b1d18" strokeWidth="2" />
          )}
          {acc.badgeType === 'tinkerer' && (
            <g stroke="#1b1d18" strokeWidth="2">
              <circle cx="24" cy="17" r="6" fill="#73e2ff" />
              <circle cx="40" cy="17" r="6" fill="#73e2ff" />
              <rect x="29" y="15" width="6" height="4" fill="#f5be41" />
            </g>
          )}
          {acc.badgeType === 'hive' && (
            <g stroke="#1b1d18" strokeWidth="1.8">
              <polygon points="32,6 40,11 40,20 32,25 24,20 24,11" fill="#ffd166" />
              <circle cx="32" cy="15.5" r="2.5" fill="#1b1d18" stroke="none" />
            </g>
          )}
          {acc.badgeType === 'fortress' && (
            <path d="M14 25 L14 10 L21 10 L21 16 L28 16 L28 10 L36 10 L36 16 L43 16 L43 10 L50 10 L50 25 Z" fill="#b7c4d1" stroke="#1b1d18" strokeWidth="2.2" strokeLinejoin="round" />
          )}
          {acc.badgeType === 'mirage' && (
            <g opacity="0.9">
              <ellipse cx="32" cy="16" rx="15" ry="6" fill="none" stroke="#9cf0ff" strokeWidth="3" strokeDasharray="5 3" />
              <circle cx="32" cy="16" r="4" fill="#e6faff" />
            </g>
          )}
          {acc.badgeType === 'slipstream' && (
            <g stroke="#7ce85b" strokeWidth="3" strokeLinecap="round" fill="none">
              <path d="M14 14 Q28 9 46 14" />
              <path d="M18 21 Q32 16 50 21" />
            </g>
          )}
          {acc.badgeType === 'cactus' && (
            <g stroke="#1b1d18" strokeWidth="2">
              <rect x="27" y="6" width="10" height="19" rx="5" fill="#4aa35a" />
              <path d="M27 16 L20 14 L20 9" fill="none" stroke="#4aa35a" strokeWidth="4" strokeLinecap="round" />
              <path d="M37 14 L44 12 L44 7" fill="none" stroke="#4aa35a" strokeWidth="4" strokeLinecap="round" />
            </g>
          )}
          {acc.badgeType === 'bramble' && (
            <path d="M16 24 Q24 8 32 18 Q40 8 48 24" fill="none" stroke="#b7c4d1" strokeWidth="4" strokeLinecap="round" />
          )}
          {acc.badgeType === 'blink' && (
            <polygon points="36,4 22,18 32,18 28,28 42,14 32,14" fill="#c385ff" stroke="#1b1d18" strokeWidth="2" />
          )}
          {acc.badgeType === 'momentum' && (
            <path d="M18 25 Q26 6 34 15 Q42 4 46 25 Z" fill="#ff8243" stroke="#1b1d18" strokeWidth="2" strokeLinejoin="round" />
          )}
          {acc.badgeType === 'medic' && (
            <g>
              <rect x="20" y="7" width="24" height="19" rx="4" fill="#f4f7f5" stroke="#1b1d18" strokeWidth="2" />
              <rect x="29" y="10" width="6" height="13" fill="#ff5c72" />
              <rect x="25.5" y="13.5" width="13" height="6" fill="#ff5c72" />
            </g>
          )}
          {acc.badgeType === 'bloom' && (
            <g stroke="#1b1d18" strokeWidth="1.6">
              <circle cx="32" cy="11" r="4.5" fill="#ff96b8" />
              <circle cx="24" cy="17" r="4.5" fill="#ff96b8" />
              <circle cx="40" cy="17" r="4.5" fill="#ff96b8" />
              <circle cx="32" cy="16" r="4" fill="#ffe066" />
            </g>
          )}
          {acc.badgeType === 'hex' && (
            <g>
              <polygon points="32,5 44,23 20,23" fill="#9c5cff" stroke="#1b1d18" strokeWidth="2.2" />
              <circle cx="32" cy="17" r="3" fill="#ffe066" />
            </g>
          )}
          {acc.badgeType === 'omen' && (
            <g>
              <circle cx="32" cy="15" r="9" fill="#2c1d3d" stroke="#ff5c72" strokeWidth="2.4" />
              <circle cx="29" cy="14" r="2" fill="#ff5c72" />
              <circle cx="35" cy="14" r="2" fill="#ff5c72" />
            </g>
          )}
          {acc.badgeType === 'blobit' && (
            <g>
              <path
                d="M14 25 Q13 13 23 11 Q28 4 36 8 Q46 9 49 19 Q52 24 47 26 Q39 24 34 27 Q26 24 18 27 Q14 27 14 25 Z"
                fill="#ff87c6"
                stroke="#1b1d18"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <ellipse cx="26" cy="13" rx="5.5" ry="2.6" transform="rotate(-18 26 13)" fill="#ffd1ea" opacity="0.9" />
              <ellipse cx="32" cy="20" rx="5.2" ry="3.8" fill="#ff5ea8" stroke="#1b1d18" strokeWidth="1.6" />
              <circle cx="26.5" cy="17.5" r="2" fill="#1b1d18" />
              <circle cx="37.5" cy="17.5" r="2" fill="#1b1d18" />
              <circle cx="25.9" cy="16.9" r="0.7" fill="#ffffff" />
              <circle cx="36.9" cy="16.9" r="0.7" fill="#ffffff" />
            </g>
          )}
          {acc.badgeType === 'hypersonic' && (
            <g>
              <path d="M12 22 L28 10 L24 18 L42 6 L34 19 L52 13 L30 27 Z" fill="#38bdf8" stroke="#082f49" strokeWidth="2" strokeLinejoin="round" />
              <path d="M22 20 L34 12 L31 18 L44 13" fill="none" stroke="#fff080" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )}
          {acc.badgeType === 'phantasm' && (
            <g>
              <ellipse cx="22" cy="16" rx="9" ry="7" fill="#9cf2ff" fillOpacity="0.82" stroke="#1b2c47" strokeWidth="1.8" />
              <ellipse cx="42" cy="16" rx="9" ry="7" fill="#d19cff" fillOpacity="0.82" stroke="#1b2c47" strokeWidth="1.8" />
              <circle cx="20" cy="15" r="1.8" fill="#1b2c47" />
              <circle cx="24" cy="15" r="1.8" fill="#1b2c47" />
              <circle cx="40" cy="15" r="1.8" fill="#1b2c47" />
              <circle cx="44" cy="15" r="1.8" fill="#1b2c47" />
            </g>
          )}
          {acc.badgeType === 'new_mech' && (
            <g>
              <path d="M16 25 Q16 9 32 9 Q48 9 48 25 Z" fill="#798694" stroke="#1b1714" strokeWidth="2.4" strokeLinejoin="round" />
              <rect x="22" y="15" width="20" height="6" rx="2" fill="#ffaa33" stroke="#1b1714" strokeWidth="1.6" />
              <rect x="44" y="18" width="9" height="7" rx="2" fill="#d98934" stroke="#1b1714" strokeWidth="1.6" />
            </g>
          )}
          {acc.badgeType === 'gym_bro_cat' && (
            <g>
              <rect x="14" y="17" width="36" height="8" rx="3" fill="#ef4444" stroke="#1b120c" strokeWidth="2" />
              <rect x="17" y="20" width="30" height="2.2" fill="#ffffff" />
              <rect x="18" y="6" width="28" height="4" rx="1.5" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.5" />
              <rect x="12" y="2" width="6" height="12" rx="1.5" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
              <rect x="46" y="2" width="6" height="12" rx="1.5" fill="#1e293b" stroke="#0f172a" strokeWidth="1.2" />
            </g>
          )}
          {acc.badgeType === 'trickster' && (
            <g>
              <path d="M16 25 Q10 8 24 14 L32 4 L40 14 Q54 8 48 25 Z" fill="#a855f7" stroke="#1b120c" strokeWidth="2.2" strokeLinejoin="round" />
              <path d="M32 4 L40 14 Q54 8 48 25 L32 25 Z" fill="#ec4899" stroke="#1b120c" strokeWidth="2" strokeLinejoin="round" />
              <circle cx="14" cy="10" r="3.5" fill="#ffd166" stroke="#1b120c" strokeWidth="1.5" />
              <circle cx="50" cy="10" r="3.5" fill="#ffd166" stroke="#1b120c" strokeWidth="1.5" />
              <circle cx="32" cy="4" r="3.2" fill="#fffdf7" stroke="#1b120c" strokeWidth="1.5" />
            </g>
          )}
          {acc.badgeType === 'final_melon' && (
            <g>
              <path d="M11 26 L15 8 L25 18 L32 4 L39 18 L49 8 L53 26 Z" fill="#ffd166" stroke="#1b120c" strokeWidth="2.2" strokeLinejoin="round" />
              <circle cx="32" cy="19" r="4.2" fill="#e11d48" stroke="#1b120c" strokeWidth="1.6" />
              <circle cx="21" cy="21" r="2.5" fill="#38bdf8" stroke="#1b120c" strokeWidth="1.2" />
              <circle cx="43" cy="21" r="2.5" fill="#a855f7" stroke="#1b120c" strokeWidth="1.2" />
              <circle cx="32" cy="4" r="2.6" fill="#fffdf7" stroke="#1b120c" strokeWidth="1.4" />
            </g>
          )}
          {acc.badgeType === 'fuel_technician' && (
            <g>
              <path d="M15 26 Q16 9 32 9 Q48 9 49 26 Z" fill="#f59e0b" stroke="#1b120c" strokeWidth="2.4" strokeLinejoin="round" />
              <rect x="20" y="18" width="24" height="5" rx="2" fill="#18181b" />
              <path d="M23 20.5 L27 20.5 M31 20.5 L35 20.5 M39 20.5 L41 20.5" stroke="#facc15" strokeWidth="2.6" />
              <circle cx="32" cy="12" r="3.4" fill="#ef4444" stroke="#1b120c" strokeWidth="1.6" />
            </g>
          )}
          {acc.badgeType === 'forest_burner' && (
            <g>
              <path d="M16 25 Q22 10 29 18 Q33 4 40 16 Q46 9 49 25 Z" fill="#f97316" stroke="#1b120c" strokeWidth="2.2" strokeLinejoin="round" />
              <path d="M23 25 Q29 15 33 21 Q36 12 42 25 Z" fill="#fef08a" />
              <rect x="15" y="21" width="34" height="6" rx="2.5" fill="#7c2d12" stroke="#1b120c" strokeWidth="2" />
            </g>
          )}
          {acc.badgeType === 'brewster' && (
            <g>
              <rect x="14" y="19" width="36" height="6" rx="2.5" fill="#92400e" stroke="#1b120c" strokeWidth="2" />
              <circle cx="23" cy="20" r="8.5" fill="#38bdf8" fillOpacity="0.88" stroke="#f5be41" strokeWidth="2.8" />
              <circle cx="41" cy="20" r="8.5" fill="#a855f7" fillOpacity="0.88" stroke="#f5be41" strokeWidth="2.8" />
              <circle cx="20.5" cy="17.5" r="2.2" fill="#e0f2fe" />
              <circle cx="38.5" cy="17.5" r="2.2" fill="#f3e8ff" />
              <rect x="29.5" y="18.5" width="5" height="3.2" rx="1" fill="#d97706" stroke="#1b120c" strokeWidth="1" />
            </g>
          )}
          {acc.badgeType === 'conductor_vex' && (
            <g>
              <ellipse cx="32" cy="12" rx="19" ry="5.2" fill="none" stroke="#1b120c" strokeWidth="4.6" />
              <ellipse cx="32" cy="12" rx="19" ry="5.2" fill="none" stroke="#fbbf24" strokeWidth="2.6" />
              <ellipse cx="32" cy="12" rx="19" ry="5.2" fill="none" stroke="#fef08a" strokeWidth="1" strokeDasharray="4 6" />
              <path d="M18 22 L20 11 L44 11 L46 22 Z" fill="#1e1b4b" stroke="#1b120c" strokeWidth="2.2" strokeLinejoin="round" />
              <rect x="14" y="20.5" width="36" height="4.8" rx="2.2" fill="#312e81" stroke="#fbbf24" strokeWidth="1.6" />
              <circle cx="32" cy="16.5" r="3" fill="#e11d48" stroke="#fbbf24" strokeWidth="1.2" />
              <path d="M47 11 L52 6 L52 13" fill="none" stroke="#fde047" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="50.5" cy="14" r="2.2" fill="#fde047" stroke="#1b120c" strokeWidth="1" />
            </g>
          )}
          {acc.badgeType === 'magneto_pup' && (
            <g>
              <path d="M13 24 A8 8 0 0 1 13 38" fill="none" stroke="#1b120c" strokeWidth="7.5" strokeLinecap="round" />
              <path d="M13 24 A8 8 0 0 1 13 38" fill="none" stroke="#38bdf8" strokeWidth="4.2" strokeLinecap="round" />
              <rect x="10.5" y="22.2" width="4.5" height="3.2" rx="0.8" fill="#e2e8f0" stroke="#1b120c" strokeWidth="0.9" />
              <rect x="10.5" y="36.6" width="4.5" height="3.2" rx="0.8" fill="#e2e8f0" stroke="#1b120c" strokeWidth="0.9" />
              <path d="M51 24 A8 8 0 0 0 51 38" fill="none" stroke="#1b120c" strokeWidth="7.5" strokeLinecap="round" />
              <path d="M51 24 A8 8 0 0 0 51 38" fill="none" stroke="#f43f5e" strokeWidth="4.2" strokeLinecap="round" />
              <rect x="49" y="22.2" width="4.5" height="3.2" rx="0.8" fill="#e2e8f0" stroke="#1b120c" strokeWidth="0.9" />
              <rect x="49" y="36.6" width="4.5" height="3.2" rx="0.8" fill="#e2e8f0" stroke="#1b120c" strokeWidth="0.9" />
              <path d="M21 20 L25 9 L31 19 Z" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M43 20 L39 9 L33 19 Z" fill="#1e293b" stroke="#f43f5e" strokeWidth="1.8" strokeLinejoin="round" />
              <rect x="16" y="18" width="32" height="5.5" rx="2.2" fill="#0f172a" stroke="#1b120c" strokeWidth="1.8" />
              <circle cx="32" cy="20.7" r="2.2" fill="#38bdf8" />
            </g>
          )}
          {acc.badgeType === 'origami_ronin' && (
            <g>
              <polygon points="32,3 54,25 10,25" fill="#fff1f2" stroke="#1b120c" strokeWidth="2.4" strokeLinejoin="round" />
              <polygon points="32,3 32,25 10,25" fill="#ffe4e6" />
              <polygon points="32,3 42,25 22,25" fill="#fffdf7" stroke="#e11d48" strokeWidth="1.2" strokeLinejoin="round" />
              <path d="M18 19 L10 10 L21 15 Z" fill="#fff1f2" stroke="#1b120c" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M46 19 L54 10 L43 15 Z" fill="#fff1f2" stroke="#1b120c" strokeWidth="1.8" strokeLinejoin="round" />
              <polygon points="32,7 38,20 26,20" fill="#e11d48" stroke="#1b120c" strokeWidth="1.4" strokeLinejoin="round" />
              <circle cx="32" cy="17.5" r="2.2" fill="#fde047" />
              <rect x="11" y="22.5" width="42" height="3.8" rx="1.5" fill="#e11d48" stroke="#1b120c" strokeWidth="1.4" />
            </g>
          )}
          {acc.badgeType === 'chrono_chef' && (
            <g>
              <circle cx="21" cy="12" r="8.2" fill="#f8fafc" stroke="#1b120c" strokeWidth="2.2" />
              <circle cx="43" cy="12" r="8.2" fill="#f8fafc" stroke="#1b120c" strokeWidth="2.2" />
              <circle cx="32" cy="9.5" r="9.8" fill="#ffffff" stroke="#1b120c" strokeWidth="2.2" />
              <circle cx="21" cy="12.5" r="7" fill="#f8fafc" />
              <circle cx="43" cy="12.5" r="7" fill="#f8fafc" />
              <circle cx="32" cy="10.2" r="8.6" fill="#ffffff" />
              <rect x="17" y="16" width="30" height="9" rx="2" fill="#f1f5f9" stroke="#1b120c" strokeWidth="2" />
              <path d="M23 16 L23 25 M32 15 L32 25 M41 16 L41 25" stroke="#cbd5e1" strokeWidth="1.4" />
              <rect x="16.5" y="22" width="31" height="3.8" rx="1.4" fill="#f59e0b" stroke="#1b120c" strokeWidth="1.3" />
              <circle cx="41" cy="29" r="5.6" fill="#fef3c7" fillOpacity="0.45" stroke="#1b120c" strokeWidth="2.8" />
              <circle cx="41" cy="29" r="5.6" fill="none" stroke="#f59e0b" strokeWidth="1.6" />
              <path d="M41 29 L41 25.8 M41 29 L43.6 30" stroke="#78350f" strokeWidth="1.2" strokeLinecap="round" />
            </g>
          )}
          {acc.badgeType === 'captain_barnacle' && (
            <g>
              <path d="M6 25 Q18 11 32 7 Q46 11 58 25 Q32 21 6 25 Z" fill="#1e293b" stroke="#1b120c" strokeWidth="2.6" strokeLinejoin="round" />
              <path d="M9 24 Q20 13 32 9 Q44 13 55 24" fill="none" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M44 14 Q52 4 58 7 Q54 16 46 18 Z" fill="#2dd4bf" stroke="#1b120c" strokeWidth="1.7" strokeLinejoin="round" />
              <path d="M47 16 L54 9" stroke="#ccfbf1" strokeWidth="1.2" strokeLinecap="round" />
              <circle cx="32" cy="17.5" r="4.2" fill="#e2e8f0" stroke="#1b120c" strokeWidth="1.4" />
              <circle cx="30.6" cy="17" r="0.9" fill="#0f172a" />
              <circle cx="33.4" cy="17" r="0.9" fill="#0f172a" />
              <path d="M30 20 L34 20" stroke="#0f172a" strokeWidth="1" />
            </g>
          )}
          {acc.badgeType === 'solaris_prism' && (
            <g>
              <g stroke="#1b120c" strokeWidth="3.8" strokeLinecap="round">
                <line x1="32" y1="3" x2="32" y2="12" />
                <line x1="17" y1="7" x2="22" y2="14" />
                <line x1="47" y1="7" x2="42" y2="14" />
                <line x1="9" y1="16" x2="17" y2="19" />
                <line x1="55" y1="16" x2="47" y2="19" />
              </g>
              <g stroke="#fde047" strokeWidth="2.2" strokeLinecap="round">
                <line x1="32" y1="3" x2="32" y2="12" />
                <line x1="17" y1="7" x2="22" y2="14" />
                <line x1="47" y1="7" x2="42" y2="14" />
                <line x1="9" y1="16" x2="17" y2="19" />
                <line x1="55" y1="16" x2="47" y2="19" />
              </g>
              <path d="M15 24 Q32 10 49 24" fill="none" stroke="#1b120c" strokeWidth="4.4" strokeLinecap="round" />
              <path d="M15 24 Q32 10 49 24" fill="none" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
              <polygon points="32,8 37,16 32,24 27,16" fill="#7dd3fc" stroke="#1b120c" strokeWidth="1.6" strokeLinejoin="round" />
              <polygon points="32,8 37,16 32,16" fill="#f472b6" opacity="0.7" />
              <circle cx="21" cy="18" r="2.2" fill="#f472b6" stroke="#1b120c" strokeWidth="1.1" />
              <circle cx="43" cy="18" r="2.2" fill="#7dd3fc" stroke="#1b120c" strokeWidth="1.1" />
            </g>
          )}
          {acc.badgeType === 'bone_dj' && (
            <g>
              <path d="M12 29 A20 18 0 0 1 52 29" fill="none" stroke="#1b120c" strokeWidth="7.2" strokeLinecap="round" />
              <path d="M12 29 A20 18 0 0 1 52 29" fill="none" stroke="#e879f9" strokeWidth="3.8" strokeLinecap="round" />
              <path d="M22 14 A18 16 0 0 1 42 14" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
              <ellipse cx="11" cy="30" rx="5.5" ry="9.2" fill="#38bdf8" stroke="#1b120c" strokeWidth="2.4" />
              <ellipse cx="11" cy="30" rx="2.4" ry="4.8" fill="#0f172a" />
              <ellipse cx="53" cy="30" rx="5.5" ry="9.2" fill="#e879f9" stroke="#1b120c" strokeWidth="2.4" />
              <ellipse cx="53" cy="30" rx="2.4" ry="4.8" fill="#0f172a" />
              <circle cx="11" cy="30" r="1.4" fill="#e0f2fe" />
              <circle cx="53" cy="30" r="1.4" fill="#fae8ff" />
            </g>
          )}
          {acc.badgeType === 'tecton' && (
            <g>
              <path d="M12 26 A20 18 0 0 1 52 26 Z" fill="#44403c" stroke="#1b120c" strokeWidth="2.4" strokeLinejoin="round" />
              <path d="M14 25 A18 15 0 0 1 50 25" fill="none" stroke="#f97316" strokeWidth="1.6" />
              <rect x="27" y="8" width="10" height="17" rx="2" fill="#292524" stroke="#1b120c" strokeWidth="1.8" />
              <rect x="11" y="22.5" width="42" height="4.8" rx="2" fill="#292524" stroke="#f97316" strokeWidth="1.4" />
              <circle cx="32" cy="17.5" r="5.2" fill="#f97316" stroke="#1b120c" strokeWidth="1.8" />
              <circle cx="32" cy="17.5" r="3.4" fill="#fef08a" />
              <circle cx="31" cy="16.5" r="1.1" fill="#ffffff" />
              <circle cx="18" cy="20" r="1.2" fill="#f97316" />
              <circle cx="46" cy="20" r="1.2" fill="#f97316" />
            </g>
          )}
        </svg>
      )}

      <div
        className="relative w-full h-full overflow-hidden rounded-[50%_50%_46%_46%/54%_54%_46%_46%] border-2 shadow-md"
        style={{
          borderColor: locked ? 'rgba(255,255,255,0.14)' : acc.rimColor,
          background: '#202428',
        }}
      >
        <img
          src={PLAYER_IMAGE_SRC}
          alt={locked ? 'Locked melon cat' : char.name}
          referrerPolicy="no-referrer"
          draggable={false}
          className="w-full h-full object-cover scale-[1.18]"
          style={{
            filter: locked
              ? 'grayscale(1) brightness(0.24) contrast(1.1)'
              : `hue-rotate(${acc.hueRotate}deg) saturate(${acc.saturate}) brightness(${acc.brightness})`,
          }}
        />
        {!locked && acc.badgeType === 'bandana' && (
          <div className="absolute top-[25%] inset-x-0 h-[14%] bg-[#f24b6a] border-y border-[#1b1d18]" />
        )}
        {!locked && acc.badgeType === 'hunter' && (
          <div className="absolute top-[24%] inset-x-0 h-[14%] bg-[#e6782e] border-y border-[#1b1d18] flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full border-2 border-[#ffd166]" />
          </div>
        )}
        {!locked && acc.badgeType === 'brawler' && (
          <div className="absolute top-[25%] inset-x-0 h-[13%] bg-[#e64848] border-y border-[#1b1d18] flex items-center justify-end pr-1">
            <div className="w-2 h-2 rounded-full bg-[#ffd166]" />
          </div>
        )}
        {!locked && acc.badgeType === 'sprinter' && (
          <div className="absolute top-[24%] inset-x-0 h-[13%] bg-[#f5be41] border-y border-[#1b1d18] flex items-center justify-center">
            <div className="w-3/4 h-[35%] rounded-full bg-[#1b1d18]/75" />
          </div>
        )}
        {!locked && acc.badgeType === 'brewster' && (
          <div className="absolute inset-x-0 bottom-0 h-[34%] pointer-events-none">
            <div className="absolute inset-0 bg-[#f8fafc] border-t-2 border-[#334155]" />
            <div className="absolute left-1/2 -translate-x-1/2 top-0 w-0 h-0 border-l-[8px] border-r-[8px] border-t-[11px] border-l-transparent border-r-transparent border-t-[#38bdf8]" />
            <div className="absolute left-1/2 -translate-x-1/2 top-[45%] w-1.5 h-1.5 rounded-full bg-[#475569]" />
            <div className="absolute left-[18%] bottom-[16%] w-[20%] h-[36%] rounded-sm border border-[#94a3b8] bg-[#e2e8f0]" />
          </div>
        )}
        {!locked && acc.badgeType === 'fuel_technician' && (
          <div className="absolute inset-x-0 bottom-0 h-[22%] bg-[#334155]/90 border-t-2 border-[#f59e0b] flex items-center justify-around px-1">
            <div className="w-2.5 h-2 rounded-sm bg-[#f59e0b]" />
            <div className="w-3 h-2 rounded-sm bg-[#ef4444]" />
            <div className="w-2.5 h-2 rounded-sm bg-[#f59e0b]" />
          </div>
        )}
        {!locked && acc.badgeType === 'forest_burner' && (
          <div className="absolute inset-x-0 bottom-0 h-[24%] bg-[#431407]/90 border-t-2 border-[#f97316] flex items-center justify-center gap-1">
            <div className="w-2 h-2 rounded-full bg-[#fde047]" />
            <div className="w-5 h-1.5 rounded-full bg-[#fb923c]" />
            <div className="w-2 h-2 rounded-full bg-[#fde047]" />
          </div>
        )}
        {!locked && acc.badgeType === 'conductor_vex' && (
          <div className="absolute inset-x-0 bottom-0 h-[34%] pointer-events-none">
            <div className="absolute inset-0 bg-[#312e81] border-t-2 border-[#fbbf24]" />
            <div className="absolute left-1/2 -translate-x-1/2 top-0 w-0 h-0 border-l-[10px] border-r-[10px] border-t-[13px] border-l-transparent border-r-transparent border-t-[#f8fafc]" />
            <div className="absolute left-1/2 -translate-x-1/2 top-[2px] flex items-center gap-[1px]">
              <div className="w-2 h-2 rotate-45 bg-[#e11d48] border border-[#1b120c]" />
              <div className="w-1.5 h-1.5 rounded-full bg-[#fbbf24]" />
              <div className="w-2 h-2 rotate-45 bg-[#e11d48] border border-[#1b120c]" />
            </div>
            <div className="absolute left-[18%] bottom-[18%] w-1.5 h-1.5 rounded-full bg-[#fbbf24]" />
            <div className="absolute right-[18%] bottom-[18%] w-1.5 h-1.5 rounded-full bg-[#fbbf24]" />
          </div>
        )}
        {!locked && acc.badgeType === 'magneto_pup' && (
          <>
            <div className="absolute top-[25%] inset-x-0 h-[15%] bg-[#1e293b]/95 border-y-2 border-[#38bdf8] flex items-center justify-center gap-1.5">
              <div className="w-2.5 h-1.5 rounded-full bg-[#38bdf8]" />
              <div className="w-2.5 h-1.5 rounded-full bg-[#f43f5e]" />
            </div>
            <div className="absolute inset-x-0 bottom-0 h-[24%] bg-[#0f172a] border-t-2 border-[#38bdf8] flex items-center justify-center gap-2">
              <div className="w-2 h-2 rounded-sm bg-[#38bdf8]" />
              <div className="w-4 h-1.5 rounded-full bg-[#94a3b8]" />
              <div className="w-2 h-2 rounded-sm bg-[#f43f5e]" />
            </div>
          </>
        )}
        {!locked && acc.badgeType === 'origami_ronin' && (
          <div className="absolute inset-x-0 bottom-0 h-[34%] pointer-events-none">
            <div className="absolute inset-0 bg-[#fff1f2] border-t-2 border-[#1b120c]" />
            <div className="absolute inset-0 bg-gradient-to-tr from-[#e11d48] via-[#e11d48] to-transparent [clip-path:polygon(0_0,58%_100%,0_100%)]" />
            <div className="absolute inset-0 bg-gradient-to-tl from-[#fffdf7] via-[#ffe4e6] to-transparent [clip-path:polygon(100%_0,42%_100%,100%_100%)] border-l border-[#1b120c]" />
            <div className="absolute inset-x-0 bottom-[10%] h-[22%] bg-[#e11d48] border-y border-[#1b120c]" />
          </div>
        )}
        {!locked && acc.badgeType === 'chrono_chef' && (
          <div className="absolute inset-x-0 bottom-0 h-[34%] pointer-events-none">
            <div className="absolute inset-0 bg-[#f8fafc] border-t-2 border-[#334155]" />
            <div className="absolute left-1/2 -translate-x-1/2 top-0 w-0 h-0 border-l-[9px] border-r-[9px] border-t-[9px] border-l-transparent border-r-transparent border-t-[#f59e0b]" />
            <div className="absolute left-[32%] top-[42%] w-1.5 h-1.5 rounded-full bg-[#d97706] border border-[#78350f]" />
            <div className="absolute right-[32%] top-[42%] w-1.5 h-1.5 rounded-full bg-[#d97706] border border-[#78350f]" />
            <div className="absolute left-[32%] bottom-[16%] w-1.5 h-1.5 rounded-full bg-[#d97706] border border-[#78350f]" />
            <div className="absolute right-[32%] bottom-[16%] w-1.5 h-1.5 rounded-full bg-[#d97706] border border-[#78350f]" />
          </div>
        )}
        {!locked && acc.badgeType === 'captain_barnacle' && (
          <div className="absolute inset-x-0 bottom-0 h-[32%] pointer-events-none">
            <div className="absolute inset-0 bg-[#1e293b] border-t-2 border-[#fbbf24]" />
            <div className="absolute left-0 top-0 w-[26%] h-[42%] bg-[#fbbf24] rounded-br-md border-r border-b border-[#1b120c]" />
            <div className="absolute right-0 top-0 w-[26%] h-[42%] bg-[#fbbf24] rounded-bl-md border-l border-b border-[#1b120c]" />
            <div className="absolute left-1/2 -translate-x-1/2 top-[2px] w-0 h-0 border-l-[8px] border-r-[8px] border-t-[11px] border-l-transparent border-r-transparent border-t-[#2dd4bf]" />
            <div className="absolute left-1/2 -translate-x-1/2 bottom-[14%] w-3.5 h-2.5 rounded-sm bg-[#fbbf24] border border-[#1b120c]" />
          </div>
        )}
        {!locked && acc.badgeType === 'solaris_prism' && (
          <div className="absolute inset-x-0 bottom-0 h-[30%] pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-r from-[#fef08a] via-[#ffffff] to-[#7dd3fc] border-t-2 border-[#f59e0b]" />
            <div className="absolute left-1/2 -translate-x-1/2 top-[15%] w-3 h-3 rotate-45 bg-[#f472b6] border border-[#f59e0b]" />
            <div className="absolute left-[14%] top-[18%] w-2 h-2 rotate-45 bg-[#7dd3fc] border border-[#f59e0b]" />
            <div className="absolute right-[14%] top-[18%] w-2 h-2 rotate-45 bg-[#fde047] border border-[#f59e0b]" />
          </div>
        )}
        {!locked && acc.badgeType === 'bone_dj' && (
          <div className="absolute inset-x-0 bottom-0 h-[30%] pointer-events-none">
            <div className="absolute inset-0 bg-[#18181b] border-t-2 border-[#e879f9]" />
            <div className="absolute left-0 top-0 w-[30%] h-full border-r-2 border-[#38bdf8] bg-[#0f172a]/80" />
            <div className="absolute right-0 top-0 w-[30%] h-full border-l-2 border-[#e879f9] bg-[#2e1065]/60" />
            <div className="absolute left-1/2 -translate-x-1/2 top-[28%] w-3 h-1 rounded-full bg-[#38bdf8]" />
            <div className="absolute left-1/2 -translate-x-1/2 bottom-[22%] w-5 h-1 rounded-full bg-[#e879f9]" />
          </div>
        )}
        {!locked && acc.badgeType === 'tecton' && (
          <div className="absolute inset-x-0 bottom-0 h-[30%] pointer-events-none">
            <div className="absolute inset-0 bg-[#292524] border-t-2 border-[#f97316]" />
            <div className="absolute left-[22%] inset-y-0 w-[2px] bg-[#f97316] rotate-12" />
            <div className="absolute right-[24%] inset-y-0 w-[2px] bg-[#f97316] -rotate-12" />
            <div className="absolute left-1/2 -translate-x-1/2 top-[28%] w-3.5 h-3 rounded-sm bg-[#44403c] border border-[#f97316] flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-[#fef08a]" />
            </div>
          </div>
        )}
        {!locked && acc.badgeType === 'ghost' && (
          <div className="absolute inset-0 bg-[#c9e6ff]/20 pointer-events-none" />
        )}
      </div>
    </div>
  );
}
