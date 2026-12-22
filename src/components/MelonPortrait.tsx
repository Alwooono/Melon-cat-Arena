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
        {!locked && acc.badgeType === 'ghost' && (
          <div className="absolute inset-0 bg-[#c9e6ff]/20 pointer-events-none" />
        )}
      </div>
    </div>
  );
}
