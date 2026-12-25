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
          {acc.badgeType === 'necromancer' && (
            <g>
              {/* Pointed tattered Necromancer grave-hood with emerald rune stitching */}
              <path d="M8 29 Q14 14 26 7 L32 0 L38 8 Q50 14 56 29 L50 26 Q32 16 14 26 Z" fill="#161a1e" stroke="#2e3438" strokeWidth="2.4" strokeLinejoin="round" />
              <path d="M12 25 Q32 12 52 25" fill="none" stroke="#3ee89b" strokeWidth="1.6" strokeDasharray="3 2" />
              {/* Bone trim spikes along hood brow */}
              <polygon points="18,22 22,12 26,20" fill="#c9c2b2" stroke="#161a1e" strokeWidth="1.4" strokeLinejoin="round" />
              <polygon points="28,18 32,7 36,18" fill="#dcd5c7" stroke="#161a1e" strokeWidth="1.5" strokeLinejoin="round" />
              <polygon points="38,20 42,12 46,22" fill="#c9c2b2" stroke="#161a1e" strokeWidth="1.4" strokeLinejoin="round" />
              {/* Glowing spectral emerald eyes under cowl */}
              <ellipse cx="25" cy="27.5" rx="3.2" ry="1.9" fill="#9cf6d9" transform="rotate(-10 25 27.5)" />
              <ellipse cx="39" cy="27.5" rx="3.2" ry="1.9" fill="#9cf6d9" transform="rotate(10 39 27.5)" />
              {/* Hanging brass soul lantern */}
              <line x1="12" y1="26" x2="9" y2="35" stroke="#2e3438" strokeWidth="1.6" />
              <circle cx="9" cy="36.5" r="3.4" fill="#3ee89b" stroke="#c9c2b2" strokeWidth="1.2" />
              <circle cx="9" cy="36.5" r="1.5" fill="#9cf6d9" />
            </g>
          )}
          {acc.badgeType === 'astra_scribe' && (
            <g>
              {/* Celestial starlight scholar hat with brass armillary ring & feather quill */}
              <ellipse cx="32" cy="24" rx="26" ry="5.5" fill="#172554" stroke="#fbbf24" strokeWidth="2" />
              <path d="M16 23 L25 8 Q34 2 44 10 L48 23 Z" fill="#1e3a8a" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
              <path d="M22 20 Q32 13 42 20" fill="none" stroke="#7dd3fc" strokeWidth="1.4" />
              {/* Brass astrolabe ring */}
              <ellipse cx="32" cy="15" rx="15" ry="4.5" transform="rotate(-14 32 15)" fill="none" stroke="#fbbf24" strokeWidth="2" />
              {/* Ivory comet-quill feather */}
              <path d="M40 16 Q50 5 57 3 Q53 12 43 18 Z" fill="#e0f2fe" stroke="#0f172a" strokeWidth="1.4" strokeLinejoin="round" />
              <line x1="40" y1="16" x2="55" y2="5" stroke="#fbbf24" strokeWidth="1.1" />
              {/* Crescent moon emblem & stars */}
              <circle cx="31" cy="15" r="4.2" fill="#fde047" stroke="#0f172a" strokeWidth="1.2" />
              <circle cx="33" cy="14.3" r="3.4" fill="#1e3a8a" />
              <circle cx="17" cy="13" r="1.6" fill="#fef08a" />
              <circle cx="49" cy="19" r="1.4" fill="#7dd3fc" />
            </g>
          )}
          {acc.badgeType === 'cinder_smith' && (
            <g>
              {/* Riveted volcanic smith helmet with glowing welding goggles */}
              <path d="M13 26 A19 17 0 0 1 51 26 Z" fill="#292524" stroke="#0c0a09" strokeWidth="2.4" strokeLinejoin="round" />
              <path d="M29 9 L35 9 L36 22 L28 22 Z" fill="#f97316" stroke="#0c0a09" strokeWidth="1.6" />
              <rect x="11" y="21.5" width="42" height="5.5" rx="2.5" fill="#44403c" stroke="#0c0a09" strokeWidth="2" />
              {/* Brass goggles perched on rim */}
              <circle cx="24" cy="21" r="5.2" fill="#78350f" stroke="#fbbf24" strokeWidth="2" />
              <circle cx="40" cy="21" r="5.2" fill="#78350f" stroke="#fbbf24" strokeWidth="2" />
              <circle cx="24" cy="21" r="3.3" fill="#fef08a" />
              <circle cx="40" cy="21" r="3.3" fill="#fde047" />
              <circle cx="22.8" cy="19.8" r="1.1" fill="#ffffff" />
              <circle cx="38.8" cy="19.8" r="1.1" fill="#ffffff" />
              <rect x="29.5" y="19.5" width="5" height="2.8" rx="1" fill="#fbbf24" />
              {/* Glowing ember rivets */}
              <circle cx="17" cy="16" r="1.3" fill="#f97316" />
              <circle cx="47" cy="16" r="1.3" fill="#f97316" />
            </g>
          )}
          {acc.badgeType === 'myco_brewer' && (
            <g>
              {/* Sculptural bioluminescent toadstool cap */}
              <path d="M9 26 Q13 18 32 18 Q51 18 55 26 Q32 30 9 26 Z" fill="#fde68a" stroke="#1b1814" strokeWidth="1.8" />
              <path d="M8 25 Q11 5 32 4 Q53 5 56 25 Q32 21 8 25 Z" fill="#0f766e" stroke="#042f2e" strokeWidth="2.4" strokeLinejoin="round" />
              <path d="M12 22 Q32 15 52 22" fill="none" stroke="#2dd4bf" strokeWidth="1.8" opacity="0.8" />
              {/* Glowing spotted cap markings */}
              <ellipse cx="21" cy="14" rx="4.2" ry="3.2" transform="rotate(-18 21 14)" fill="#5eead4" stroke="#115e59" strokeWidth="1" />
              <ellipse cx="34" cy="10" rx="4.6" ry="3" fill="#fb7185" stroke="#881337" strokeWidth="1" />
              <circle cx="45" cy="15" r="3" fill="#fde68a" stroke="#0f766e" strokeWidth="1" />
              <circle cx="28" cy="18" r="1.8" fill="#fef08a" />
              {/* Hanging bioluminescent spore drops */}
              <line x1="15" y1="26" x2="14" y2="32" stroke="#5eead4" strokeWidth="1.2" />
              <circle cx="14" cy="33" r="1.8" fill="#99f6e4" />
              <line x1="50" y1="26" x2="51" y2="31" stroke="#fb7185" strokeWidth="1.2" />
              <circle cx="51" cy="32" r="1.6" fill="#fda4af" />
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
        {!locked && acc.badgeType === 'necromancer' && (
          <div className="absolute inset-x-0 bottom-0 h-[35%] pointer-events-none">
            <div className="absolute inset-0 bg-[#161a1e] border-t-2 border-[#3ee89b]" />
            <div className="absolute left-1/2 -translate-x-1/2 top-[2px] w-[42%] h-[3px] rounded-full bg-[#c9c2b2]" />
            <div className="absolute left-1/2 -translate-x-1/2 top-[34%] w-[34%] h-[3px] rounded-full bg-[#9ea099]" />
            <div className="absolute left-1/2 -translate-x-1/2 top-[8%] w-3 h-3 rounded-full bg-[#dcd5c7] border border-[#161a1e] flex items-center justify-center">
              <div className="w-1.5 h-1 rounded-full bg-[#3ee89b]" />
            </div>
            <div className="absolute left-[10%] top-[2px] w-2.5 h-2 rounded-full bg-[#c9c2b2] border border-[#161a1e]" />
            <div className="absolute right-[10%] top-[2px] w-2.5 h-2 rounded-full bg-[#c9c2b2] border border-[#161a1e]" />
          </div>
        )}
        {!locked && acc.badgeType === 'astra_scribe' && (
          <div className="absolute inset-x-0 bottom-0 h-[34%] pointer-events-none">
            <div className="absolute inset-0 bg-[#172554] border-t-2 border-[#fbbf24]" />
            <div className="absolute left-1/2 -translate-x-1/2 top-0 w-0 h-0 border-l-[10px] border-r-[10px] border-t-[12px] border-l-transparent border-r-transparent border-t-[#f8fafc]" />
            <div className="absolute left-1/2 -translate-x-1/2 top-[38%] w-3 h-3 rounded-full bg-[#7dd3fc] border border-[#fbbf24]" />
            <div className="absolute left-[18%] bottom-[18%] w-1.5 h-1.5 rounded-full bg-[#fde047]" />
            <div className="absolute right-[18%] top-[28%] w-1.5 h-1.5 rounded-full bg-[#fde047]" />
            <div className="absolute right-[14%] bottom-0 w-[14%] h-[85%] bg-[#38bdf8] border-x border-[#fbbf24]/80" />
          </div>
        )}
        {!locked && acc.badgeType === 'cinder_smith' && (
          <div className="absolute inset-x-0 bottom-0 h-[35%] pointer-events-none">
            <div className="absolute inset-0 bg-[#431407] border-t-2 border-[#fbbf24]" />
            <div className="absolute inset-x-[16%] inset-y-0 bg-[#7c2d12] border-x-2 border-[#292524]" />
            <div className="absolute left-[16%] top-[12%] w-1.5 h-1.5 rounded-full bg-[#fbbf24]" />
            <div className="absolute right-[16%] top-[12%] w-1.5 h-1.5 rounded-full bg-[#fbbf24]" />
            <div className="absolute inset-x-0 bottom-[22%] h-[22%] bg-[#292524] border-y border-[#f97316] flex items-center justify-center">
              <div className="w-3.5 h-2.5 rounded-sm bg-[#fbbf24] border border-[#0c0a09]" />
            </div>
          </div>
        )}
        {!locked && acc.badgeType === 'myco_brewer' && (
          <div className="absolute inset-x-0 bottom-0 h-[34%] pointer-events-none">
            <div className="absolute inset-0 bg-[#134e4a] border-t-2 border-[#fde68a]" />
            <div className="absolute inset-x-0 top-0 h-[26%] bg-[#0f766e] border-b border-[#5eead4]/70" />
            <div className="absolute left-[16%] top-[36%] w-2.5 h-4 rounded-b-full bg-[#5eead4] border border-[#042f2e]" />
            <div className="absolute left-1/2 -translate-x-1/2 top-[34%] w-2.5 h-4 rounded-b-full bg-[#fb7185] border border-[#4c0519]" />
            <div className="absolute right-[16%] top-[36%] w-2.5 h-4 rounded-b-full bg-[#fde047] border border-[#422006]" />
          </div>
        )}
        {!locked && acc.badgeType === 'ghost' && (
          <div className="absolute inset-0 bg-[#c9e6ff]/20 pointer-events-none" />
        )}
      </div>
    </div>
  );
}
