import {
  Atom,
  Bomb,
  Clover,
  Cog,
  Crown,
  Droplets,
  Feather,
  Flame,
  Footprints,
  Gauge,
  Gem,
  Ghost,
  Heart,
  HeartHandshake,
  Landmark,
  Magnet,
  Moon,
  PawPrint,
  Shield,
  Skull,
  Snowflake,
  Sparkles,
  Sprout,
  Swords,
  Wine,
  Wrench,
  Zap,
} from 'lucide-react';
import { ArchitectItemId, ItemIconKey, StructureId, WeaponId, WeaponTier } from '../game/types';

export function WeaponIcon({ id, tier = 1, size = 40 }: { id: WeaponId; tier?: WeaponTier; size?: number }) {
  const rim = tier === 4 ? '#ffd166' : tier === 3 ? '#e4c2ff' : tier === 2 ? '#a6dcff' : '#cfd6de';
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0 drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)]">
      <defs>
        <linearGradient id={`metal_${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="50%" stopColor="#8e9aa8" />
          <stop offset="100%" stopColor="#3c444f" />
        </linearGradient>
        <linearGradient id={`wood_${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cfa06e" />
          <stop offset="100%" stopColor="#633e1f" />
        </linearGradient>
        <linearGradient id={`rind_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9cf26e" />
          <stop offset="55%" stopColor="#3b9e34" />
          <stop offset="100%" stopColor="#1b591e" />
        </linearGradient>
      </defs>

      {id === 'seed_rifle' && (
        <g transform="rotate(-18 32 32)">
          <rect x="6" y="29" width="16" height="10" rx="3" fill={`url(#wood_${id})`} stroke="#14161a" strokeWidth="2.5" />
          <rect x="20" y="25" width="28" height="10" rx="2.5" fill={`url(#metal_${id})`} stroke="#14161a" strokeWidth="2.5" />
          <rect x="46" y="27" width="12" height="6" rx="1.5" fill="#464d59" stroke="#14161a" strokeWidth="2.2" />
          <rect x="26" y="18" width="15" height="7" rx="2" fill="#2c333d" stroke="#14161a" strokeWidth="2" />
          <circle cx="30" cy="21.5" r="2" fill="#ffd166" />
          <rect x="23" y="34" width="6" height="12" rx="2" fill="#633e1f" stroke="#14161a" strokeWidth="2.2" />
          <circle cx="58" cy="30" r="3.2" fill={rim} />
        </g>
      )}
      {id === 'water_balloon' && (
        <g>
          <path d="M32 8 L39 17 L25 17 Z" fill="#2e8bc0" stroke="#14161a" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="26" y="16" width="12" height="4" rx="2" fill="#82d4ff" stroke="#14161a" strokeWidth="2" />
          <ellipse cx="32" cy="38" rx="19" ry="20" fill="#3da8f5" stroke="#14161a" strokeWidth="3" />
          <ellipse cx="32" cy="35" rx="15" ry="15" fill="#66c8ff" opacity="0.55" />
          <ellipse cx="24" cy="29" rx="5.5" ry="7.5" transform="rotate(-24 24 29)" fill="#e3f6ff" opacity="0.92" />
          <circle cx="42" cy="44" r="3.2" fill="#1e6ba8" />
          <circle cx="45" cy="37" r="2" fill="#bceaff" />
        </g>
      )}
      {id === 'rind_slicer' && (
        <g transform="rotate(-38 32 32)">
          <rect x="7" y="28" width="16" height="8" rx="2.5" fill={`url(#wood_${id})`} stroke="#14161a" strokeWidth="2.5" />
          <rect x="21" y="23" width="5" height="18" rx="2" fill={rim} stroke="#14161a" strokeWidth="2.2" />
          <path d="M26 20 Q44 19 59 32 Q44 45 26 44 Z" fill={`url(#rind_${id})`} stroke="#14161a" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M28 25 Q42 25 51 32 Q42 39 28 39 Z" fill="#f24b6a" stroke="#14161a" strokeWidth="1.5" />
          <circle cx="35" cy="30" r="1.8" fill="#14161a" />
          <circle cx="41" cy="34" r="1.8" fill="#14161a" />
          <line x1="27" y1="22" x2="52" y2="28" stroke="#e4ffcb" strokeWidth="2" opacity="0.7" />
        </g>
      )}
      {id === 'juice_smg' && (
        <g transform="rotate(-14 32 32)">
          <rect x="8" y="23" width="38" height="15" rx="4" fill="#e63e5c" stroke="#14161a" strokeWidth="2.6" />
          <rect x="12" y="26" width="28" height="5" rx="2" fill="#ff8ea3" opacity="0.65" />
          <rect x="24" y="37" width="10" height="16" rx="2.5" fill="#ffd166" stroke="#14161a" strokeWidth="2.4" />
          <rect x="45" y="27" width="11" height="7" rx="2" fill={`url(#metal_${id})`} stroke="#14161a" strokeWidth="2.2" />
          <circle cx="17" cy="30.5" r="2.2" fill="#14161a" />
          <circle cx="39" cy="30.5" r="2.2" fill={rim} />
        </g>
      )}
      {id === 'melon_slingshot' && (
        <g>
          <path d="M32 56 L32 33 L16 14 M32 33 L48 14" fill="none" stroke={`url(#wood_${id})`} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M32 56 L32 33 L16 14 M32 33 L48 14" fill="none" stroke="#14161a" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" opacity="0.22" />
          <path d="M16 15 L32 28 L48 15" fill="none" stroke="#7ce85b" strokeWidth="4" strokeLinecap="round" />
          <circle cx="32" cy="24" r="5.5" fill="#f5be41" stroke="#14161a" strokeWidth="2.2" />
          <circle cx="30.5" cy="22.5" r="1.8" fill="#fff6cc" />
        </g>
      )}
      {id === 'thorny_vine' && (
        <g>
          <path d="M10 52 Q24 14 55 20" fill="none" stroke="#2d8a4b" strokeWidth="9" strokeLinecap="round" />
          <path d="M10 52 Q24 14 55 20" fill="none" stroke="#6ee755" strokeWidth="4.5" strokeLinecap="round" />
          <polygon points="24,25 18,17 28,20" fill="#ff5c72" stroke="#14161a" strokeWidth="1.5" />
          <polygon points="38,19 36,9 44,18" fill="#ff5c72" stroke="#14161a" strokeWidth="1.5" />
          <polygon points="18,41 11,36 22,38" fill="#ff5c72" stroke="#14161a" strokeWidth="1.5" />
          <circle cx="53" cy="20" r="5" fill="#ffe082" stroke="#14161a" strokeWidth="2" />
        </g>
      )}
      {id === 'pulp_shotgun' && (
        <g transform="rotate(-18 32 32)">
          <rect x="6" y="30" width="16" height="10" rx="3" fill={`url(#wood_${id})`} stroke="#14161a" strokeWidth="2.5" />
          <rect x="20" y="21" width="36" height="10" rx="2.5" fill={`url(#metal_${id})`} stroke="#14161a" strokeWidth="2.6" />
          <rect x="20" y="29" width="30" height="7" rx="2" fill="#464d59" stroke="#14161a" strokeWidth="2.2" />
          <rect x="27" y="34" width="14" height="7" rx="2" fill="#ffd166" stroke="#14161a" strokeWidth="2.2" />
          <circle cx="54" cy="26" r="2.5" fill="#ff8243" />
        </g>
      )}
      {id === 'seed_mortar' && (
        <g transform="rotate(-24 32 32)">
          <rect x="10" y="22" width="34" height="22" rx="7" fill="#516154" stroke="#14161a" strokeWidth="3" />
          <rect x="16" y="26" width="18" height="5" rx="2" fill="#829986" opacity="0.6" />
          <circle cx="48" cy="33" r="10" fill="#ff6e3a" stroke="#14161a" strokeWidth="2.8" />
          <circle cx="45" cy="29.5" r="3.2" fill="#ffe066" />
          <rect x="16" y="42" width="22" height="6" rx="2" fill="#3a403a" stroke="#14161a" strokeWidth="2" />
        </g>
      )}
      {id === 'laser_cucumber' && (
        <g transform="rotate(-18 32 32)">
          <rect x="8" y="22" width="40" height="20" rx="10" fill="#36ba7e" stroke="#14161a" strokeWidth="2.8" />
          <rect x="14" y="28" width="22" height="6" rx="3" fill="#b8ffe0" />
          <circle cx="50" cy="32" r="7.5" fill="#7ef9ff" stroke="#14161a" strokeWidth="2.4" />
          <circle cx="48" cy="30" r="2.5" fill="#ffffff" />
          <rect x="18" y="40" width="12" height="8" rx="2" fill="#464d59" stroke="#14161a" strokeWidth="2" />
        </g>
      )}
      {id === 'watermelon_hammer' && (
        <g transform="rotate(-35 32 32)">
          <rect x="27" y="24" width="10" height="34" rx="3.5" fill={`url(#wood_${id})`} stroke="#14161a" strokeWidth="2.6" />
          <rect x="11" y="10" width="42" height="22" rx="7" fill={`url(#rind_${id})`} stroke="#14161a" strokeWidth="3" />
          <rect x="18" y="15" width="28" height="12" rx="4" fill="#f24b6a" stroke="#14161a" strokeWidth="1.8" />
          <circle cx="25" cy="21" r="2" fill="#14161a" />
          <circle cx="32" cy="21" r="2" fill="#14161a" />
          <circle cx="39" cy="21" r="2" fill="#14161a" />
        </g>
      )}
      {id === 'frost_wand' && (
        <g transform="rotate(-35 32 32)">
          <rect x="28" y="24" width="8" height="34" rx="3" fill="#68849e" stroke="#14161a" strokeWidth="2.5" />
          <polygon points="32,6 45,20 32,31 19,20" fill="#73e2ff" stroke="#14161a" strokeWidth="2.6" />
          <polygon points="32,10 39,20 32,26 25,20" fill="#e6faff" />
          <circle cx="28" cy="16" r="2.2" fill="#ffffff" />
        </g>
      )}
      {id === 'golden_minigun' && (
        <g transform="rotate(-14 32 32)">
          <rect x="6" y="22" width="40" height="20" rx="5" fill="#f5be41" stroke="#14161a" strokeWidth="2.8" />
          <rect x="44" y="23" width="14" height="5" rx="1.5" fill="#fff2a8" stroke="#14161a" strokeWidth="2" />
          <rect x="44" y="30" width="14" height="5" rx="1.5" fill="#fff2a8" stroke="#14161a" strokeWidth="2" />
          <rect x="44" y="37" width="14" height="5" rx="1.5" fill="#fff2a8" stroke="#14161a" strokeWidth="2" />
          <rect x="16" y="29" width="18" height="7" rx="2" fill="#6e4b10" />
          <circle cx="13" cy="27" r="2.2" fill="#fff6cc" />
        </g>
      )}

      {/* 3 NEW ENGINEERING WEAPONS */}
      {id === 'turret_wrench' && (
        <g transform="rotate(-38 32 32)">
          <rect x="27" y="22" width="10" height="32" rx="3" fill={`url(#metal_${id})`} stroke="#14161a" strokeWidth="2.6" />
          <path d="M18 14 A14 14 0 1 1 46 14 L40 20 L36 14 L28 14 L24 20 Z" fill="#45d9c6" stroke="#14161a" strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="25" y="49" width="14" height="8" rx="3" fill="#f5be41" stroke="#14161a" strokeWidth="2.2" />
          <circle cx="32" cy="34" r="3" fill={rim} />
        </g>
      )}
      {id === 'arc_coil' && (
        <g>
          <rect x="26" y="34" width="12" height="22" rx="3" fill={`url(#metal_${id})`} stroke="#14161a" strokeWidth="2.6" />
          <ellipse cx="32" cy="29" rx="18" ry="6" fill="#73e2ff" stroke="#14161a" strokeWidth="2.4" />
          <ellipse cx="32" cy="20" rx="13" ry="5" fill="#c385ff" stroke="#14161a" strokeWidth="2.4" />
          <circle cx="32" cy="11" r="7" fill="#e6faff" stroke="#14161a" strokeWidth="2.4" />
          <path d="M15 16 L22 11 M49 16 L42 11" stroke="#ffe066" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {id === 'drone_pod' && (
        <g>
          <polygon points="32,12 52,24 44,48 20,48 12,24" fill="#3a4554" stroke="#14161a" strokeWidth="2.8" />
          <ellipse cx="32" cy="32" rx="13" ry="11" fill="#45d9c6" stroke="#14161a" strokeWidth="2.2" />
          <circle cx="32" cy="32" r="5.5" fill="#ffd166" stroke="#14161a" strokeWidth="1.8" />
          <rect x="6" y="21" width="10" height="5" rx="2.5" fill="#ffd166" stroke="#14161a" strokeWidth="2" />
          <rect x="48" y="21" width="10" height="5" rx="2.5" fill="#ffd166" stroke="#14161a" strokeWidth="2" />
        </g>
      )}

      {/* 10 NEW CLASS WEAPONS */}
      {id === 'runic_orbiter' && (
        <g>
          <ellipse cx="32" cy="32" rx="23" ry="10" transform="rotate(-25 32 32)" fill="none" stroke="#e4b8ff" strokeWidth="3" />
          <ellipse cx="32" cy="32" rx="23" ry="10" transform="rotate(35 32 32)" fill="none" stroke="#73e2ff" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="11" fill="#9c5cff" stroke="#14161a" strokeWidth="2.8" />
          <circle cx="29" cy="29" r="4" fill="#ffe6ff" />
          <circle cx="51" cy="23" r="4" fill="#ffe066" stroke="#14161a" strokeWidth="1.8" />
        </g>
      )}
      {id === 'prism_beam' && (
        <g>
          <polygon points="32,8 56,50 8,50" fill="#7ef9ff" stroke="#14161a" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="32,16 46,44 18,44" fill="#e499ff" opacity="0.8" />
          <line x1="6" y1="30" x2="58" y2="30" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="30" r="5" fill="#ffffff" />
        </g>
      )}
      {id === 'sawblade_yoyo' && (
        <g>
          <polygon
            points="32,6 39,14 50,12 49,23 58,31 49,39 50,50 39,48 32,58 25,48 14,50 15,39 6,31 15,23 14,12 25,14"
            fill={`url(#metal_${id})`}
            stroke="#14161a"
            strokeWidth="2.6"
          />
          <circle cx="32" cy="32" r="11" fill="#ff5c72" stroke="#14161a" strokeWidth="2.4" />
          <circle cx="32" cy="32" r="4.5" fill="#ffe082" />
        </g>
      )}
      {id === 'piston_crusher' && (
        <g transform="rotate(-24 32 32)">
          <rect x="7" y="25" width="18" height="14" rx="3" fill="#464d59" stroke="#14161a" strokeWidth="2.6" />
          <path d="M25 26 L30 38 L35 26 L40 38" fill="none" stroke="#f5be41" strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="39" y="16" width="18" height="32" rx="5" fill={`url(#metal_${id})`} stroke="#14161a" strokeWidth="2.8" />
          <rect x="51" y="19" width="4" height="26" rx="1.5" fill="#ff8243" />
        </g>
      )}
      {id === 'rivet_flak' && (
        <g transform="rotate(-16 32 32)">
          <rect x="8" y="22" width="38" height="20" rx="4" fill="#a87643" stroke="#14161a" strokeWidth="2.8" />
          <rect x="44" y="20" width="12" height="24" rx="3" fill="#ff8243" stroke="#14161a" strokeWidth="2.4" />
          <circle cx="18" cy="28" r="2.5" fill="#ffe082" />
          <circle cx="28" cy="35" r="2.5" fill="#ffe082" />
          <circle cx="36" cy="28" r="2.5" fill="#ffe082" />
        </g>
      )}
      {id === 'dragon_pepper' && (
        <g transform="rotate(-18 32 32)">
          <path d="M12 42 Q26 18 52 24 Q46 46 12 42 Z" fill="#ff5229" stroke="#14161a" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M12 42 Q6 36 8 28" fill="none" stroke="#58c96b" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M26 30 Q36 26 44 29" fill="none" stroke="#ffe066" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="54" cy="20" r="4" fill="#ffe066" />
        </g>
      )}
      {id === 'magma_ring' && (
        <g>
          <circle cx="32" cy="32" r="22" fill="#5e2018" stroke="#14161a" strokeWidth="3" />
          <circle cx="32" cy="32" r="16" fill="#ff5229" stroke="#ffcf56" strokeWidth="3" />
          <circle cx="32" cy="32" r="7" fill="#fff099" />
        </g>
      )}
      {id === 'void_scythe' && (
        <g transform="rotate(-18 32 32)">
          <rect x="27" y="16" width="7" height="44" rx="3" fill="#3a2a4d" stroke="#14161a" strokeWidth="2.5" />
          <path d="M10 22 Q32 4 56 26 Q38 22 24 30 Z" fill="#b366ff" stroke="#14161a" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M14 21 Q32 10 49 23" fill="none" stroke="#ffb5e8" strokeWidth="2.5" />
        </g>
      )}
      {id === 'eclipse_dagger' && (
        <g transform="rotate(-38 32 32)">
          <rect x="10" y="28" width="14" height="8" rx="2.5" fill="#2c2238" stroke="#14161a" strokeWidth="2.4" />
          <rect x="23" y="22" width="5" height="20" rx="2" fill="#ff73b8" stroke="#14161a" strokeWidth="2.2" />
          <path d="M28 24 L58 32 L28 40 Z" fill="#8b4be0" stroke="#14161a" strokeWidth="2.6" strokeLinejoin="round" />
          <line x1="30" y1="32" x2="50" y2="32" stroke="#ffe0f5" strokeWidth="2" />
        </g>
      )}
      {id === 'soul_lantern' && (
        <g>
          <path d="M24 14 Q32 4 40 14" fill="none" stroke="#c385ff" strokeWidth="3.5" />
          <rect x="18" y="14" width="28" height="36" rx="8" fill="#311f47" stroke="#14161a" strokeWidth="2.8" />
          <rect x="22" y="20" width="20" height="24" rx="5" fill="#7ef9c4" opacity="0.9" />
          <circle cx="32" cy="32" r="6" fill="#ffffff" />
          <rect x="15" y="48" width="34" height="6" rx="3" fill="#4f366e" stroke="#14161a" strokeWidth="2" />
        </g>
      )}
      {id === 'volleyball' && (
        <g>
          <circle cx="32" cy="32" r="22" fill="#f7f9fc" stroke="#14161a" strokeWidth="3" />
          <path d="M12 24 Q28 18 39 11 A22 22 0 0 1 52 24 Q34 26 22 43 A22 22 0 0 1 12 24 Z" fill="#ff74bc" stroke="#14161a" strokeWidth="2.2" />
          <path d="M32 54 A22 22 0 0 0 54 32 Q42 36 32 30 Q29 44 32 54 Z" fill="#57c7ff" stroke="#14161a" strokeWidth="2.2" />
          <path d="M12 39 Q24 30 35 30 Q47 32 53 26" fill="none" stroke="#14161a" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M27 11 Q34 23 32 32 Q27 43 22 51" fill="none" stroke="#14161a" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="23" cy="20" rx="6" ry="3.5" transform="rotate(-28 23 20)" fill="#ffffff" opacity="0.65" />
          <circle cx="51" cy="14" r="3" fill={rim} stroke="#14161a" strokeWidth="1.5" />
        </g>
      )}
      {id === 'deck_of_cards' && (
        <g>
          <g transform="rotate(-18 24 34)">
            <rect x="13" y="13" width="22" height="34" rx="4" fill="#fde68a" stroke="#14161a" strokeWidth="2.4" />
            <text x="24" y="34" textAnchor="middle" fontSize="14" fontWeight="800" fill="#18181b">♠</text>
          </g>
          <g transform="rotate(18 40 34)">
            <rect x="29" y="13" width="22" height="34" rx="4" fill="#ffe4e6" stroke="#14161a" strokeWidth="2.4" />
            <text x="40" y="34" textAnchor="middle" fontSize="14" fontWeight="800" fill="#dc2626">♦</text>
          </g>
          <rect x="20" y="10" width="24" height="38" rx="4" fill="#fffdf7" stroke="#b91c1c" strokeWidth="2.6" />
          <rect x="23" y="13" width="18" height="32" rx="2" fill="none" stroke="#d97706" strokeWidth="1.4" />
          <text x="32" y="34" textAnchor="middle" fontSize="16" fontWeight="900" fill="#dc2626">♥</text>
        </g>
      )}
      {id === 'can_of_gasoline' && (
        <g>
          <path d="M22 14 L22 9 L39 9 L39 14" fill="none" stroke="#14161a" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22 14 L22 9 L39 9 L39 14" fill="none" stroke="#ef4444" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M40 16 L54 8 L56 12 L43 21 Z" fill="#facc15" stroke="#14161a" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="14" y="16" width="33" height="38" rx="6" fill="#dc2626" stroke="#14161a" strokeWidth="2.8" />
          <rect x="18" y="21" width="6" height="28" rx="2" fill="#f87171" opacity="0.55" />
          <path d="M22 25 L39 45 M39 25 L22 45" stroke="#7f1d1d" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="31,26 36,36 31,41 26,36" fill="#fde047" stroke="#14161a" strokeWidth="1.8" />
          <circle cx="55" cy="17" r="2.6" fill="#f59e0b" />
        </g>
      )}
      {id === 'flamethrower' && (
        <g transform="rotate(-16 32 32)">
          <rect x="6" y="34" width="22" height="12" rx="5" fill="#dc2626" stroke="#14161a" strokeWidth="2.4" />
          <rect x="10" y="37" width="12" height="4" rx="2" fill="#fbbf24" />
          <rect x="8" y="22" width="34" height="12" rx="3" fill={`url(#metal_${id})`} stroke="#14161a" strokeWidth="2.6" />
          <rect x="20" y="25" width="14" height="6" rx="2" fill="#f97316" stroke="#14161a" strokeWidth="1.6" />
          <rect x="40" y="24" width="10" height="8" rx="2" fill="#334155" stroke="#14161a" strokeWidth="2.2" />
          <path d="M50 28 Q57 18 62 28 Q57 38 50 28 Z" fill="#f97316" stroke="#14161a" strokeWidth="1.8" />
          <path d="M52 28 Q56 23 59 28 Q56 33 52 28 Z" fill="#fef08a" />
          <line x1="16" y1="34" x2="26" y2="29" stroke="#facc15" strokeWidth="2.2" />
        </g>
      )}
      {id === 'healing_potion' && (
        <g>
          <rect x="26" y="8" width="12" height="7" rx="2" fill="#b45309" stroke="#14161a" strokeWidth="2.2" />
          <rect x="24" y="14" width="16" height="6" rx="2" fill="#e2e8f0" stroke="#14161a" strokeWidth="2.2" />
          <path d="M25 20 L13 44 Q12 54 22 54 L42 54 Q52 54 51 44 L39 20 Z" fill="#e0f2fe" stroke="#14161a" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M18 35 L15 44 Q14 51 22 51 L42 51 Q50 51 49 44 L46 35 Q32 39 18 35 Z" fill="#22c55e" />
          <rect x="29" y="37" width="6" height="12" rx="1.2" fill="#ffffff" />
          <rect x="26" y="40" width="12" height="6" rx="1.2" fill="#ffffff" />
          <ellipse cx="22" cy="31" rx="3" ry="6" transform="rotate(14 22 31)" fill="#ffffff" opacity="0.8" />
        </g>
      )}
      {id === 'acid_flask' && (
        <g>
          <rect x="26" y="8" width="12" height="7" rx="2" fill="#78350f" stroke="#14161a" strokeWidth="2.2" />
          <rect x="24" y="14" width="16" height="6" rx="2" fill="#d9f99d" stroke="#14161a" strokeWidth="2.2" />
          <path d="M26 20 L12 46 Q11 54 21 54 L43 54 Q53 54 52 46 L38 20 Z" fill="#ecfccb" stroke="#14161a" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M19 34 L14 46 Q14 51 22 51 L42 51 Q50 51 50 46 L45 34 Q32 30 19 34 Z" fill="#84cc16" />
          <circle cx="27" cy="43" r="3.4" fill="#d9f99d" />
          <circle cx="38" cy="45" r="2.6" fill="#fef08a" />
          <circle cx="34" cy="27" r="2.5" fill="#a3e635" stroke="#14161a" strokeWidth="1.2" />
        </g>
      )}
      {id === 'frost_vial' && (
        <g>
          <rect x="27" y="8" width="10" height="7" rx="2" fill="#475569" stroke="#14161a" strokeWidth="2.2" />
          <rect x="24" y="14" width="16" height="6" rx="2" fill="#bae6fd" stroke="#14161a" strokeWidth="2.2" />
          <polygon points="24,20 40,20 48,36 41,54 23,54 16,36" fill="#e0f2fe" stroke="#14161a" strokeWidth="2.8" strokeLinejoin="round" />
          <polygon points="19,35 45,35 40,51 24,51" fill="#0ea5e9" />
          <polygon points="32,26 36,36 32,46 28,36" fill="#e0f2fe" />
          <circle cx="25" cy="27" r="2" fill="#ffffff" />
        </g>
      )}
      {id === 'volatile_brew' && (
        <g>
          <rect x="26" y="8" width="12" height="7" rx="2" fill="#581c87" stroke="#14161a" strokeWidth="2.2" />
          <rect x="24" y="14" width="16" height="6" rx="2" fill="#f5d0fe" stroke="#14161a" strokeWidth="2.2" />
          <circle cx="32" cy="39" r="17" fill="#fae8ff" stroke="#14161a" strokeWidth="2.8" />
          <path d="M16 39 A16 16 0 0 0 48 39 Q32 33 16 39 Z" fill="#a855f7" />
          <circle cx="26" cy="43" r="3" fill="#facc15" />
          <circle cx="37" cy="44" r="3.4" fill="#fb7185" />
          <path d="M46 16 L51 10 M52 22 L58 20 M14 21 L9 17" stroke="#facc15" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}
      {id === 'metronome_rapier' && (
        <g transform="rotate(-38 32 32)">
          <rect x="6" y="29.5" width="12" height="5" rx="2" fill="#312e81" stroke="#14161a" strokeWidth="2" />
          <circle cx="6" cy="32" r="3.4" fill="#fbbf24" stroke="#14161a" strokeWidth="1.8" />
          <ellipse cx="20" cy="32" rx="4.5" ry="9.5" fill="#fbbf24" stroke="#14161a" strokeWidth="2.2" />
          <ellipse cx="20" cy="32" rx="2" ry="5.5" fill="#fef08a" />
          <polygon points="22,29 59,32 22,35" fill="#fef08a" stroke="#14161a" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="25" y1="32" x2="54" y2="32" stroke="#d97706" strokeWidth="1.4" />
          <circle cx="36" cy="32" r="2.8" fill="#e11d48" stroke="#14161a" strokeWidth="1.2" />
        </g>
      )}
      {id === 'bass_trombone' && (
        <g transform="rotate(-24 32 32)">
          <rect x="7" y="29" width="28" height="4.5" rx="2" fill="#d97706" stroke="#14161a" strokeWidth="2" />
          <rect x="7" y="34" width="32" height="4.5" rx="2" fill="#fbbf24" stroke="#14161a" strokeWidth="2" />
          <path d="M36 29 A6 6 0 0 1 36 38.5" fill="none" stroke="#14161a" strokeWidth="6" />
          <path d="M36 29 A6 6 0 0 1 36 38.5" fill="none" stroke="#fbbf24" strokeWidth="3.2" />
          <path d="M32 29 L53 16 L53 46 L32 34 Z" fill="#f59e0b" stroke="#14161a" strokeWidth="2.4" strokeLinejoin="round" />
          <ellipse cx="53" cy="31" rx="4.2" ry="15" fill="#78350f" stroke="#fbbf24" strokeWidth="2.2" />
          <rect x="5" y="27.5" width="4" height="7" rx="1" fill="#fef08a" stroke="#14161a" strokeWidth="1.6" />
          <rect x="20" y="28" width="2.5" height="11.5" fill="#fef08a" stroke="#14161a" strokeWidth="1" />
        </g>
      )}
      {id === 'tesla_violin' && (
        <g transform="rotate(-35 32 32)">
          <rect x="36" y="29" width="20" height="6" rx="1.5" fill="#1e1b4b" stroke="#14161a" strokeWidth="2" />
          <circle cx="57" cy="32" r="3.4" fill="#fde047" stroke="#14161a" strokeWidth="1.8" />
          <path d="M12 22 Q20 17 26 24 Q31 20 38 23 Q41 32 38 41 Q31 44 26 40 Q20 47 12 42 Q7 32 12 22 Z" fill="#7c3aed" stroke="#14161a" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M15 26 Q22 25 26 27 M15 38 Q22 39 26 37" stroke="#38bdf8" strokeWidth="1.6" fill="none" />
          <rect x="28" y="25" width="3" height="14" rx="1" fill="#fde047" stroke="#14161a" strokeWidth="1" />
          <line x1="12" y1="30.5" x2="54" y2="30.5" stroke="#fef08a" strokeWidth="1.2" />
          <line x1="12" y1="33.5" x2="54" y2="33.5" stroke="#38bdf8" strokeWidth="1.2" />
          <path d="M22 14 L25 9 L28 15 L32 8" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {id === 'grand_pipe_organ' && (
        <g>
          <rect x="12" y="42" width="40" height="11" rx="2.5" fill="#312e81" stroke="#14161a" strokeWidth="2.4" />
          <rect x="15" y="45" width="34" height="5" rx="1" fill="#f8fafc" stroke="#14161a" strokeWidth="1.4" />
          <path d="M20 45 L20 48 M26 45 L26 48 M32 45 L32 48 M38 45 L38 48 M44 45 L44 48" stroke="#14161a" strokeWidth="2" />
          <rect x="14" y="22" width="7" height="21" rx="1.5" fill="#eab308" stroke="#14161a" strokeWidth="2" />
          <rect x="22" y="14" width="7.5" height="29" rx="1.5" fill="#fef08a" stroke="#14161a" strokeWidth="2" />
          <rect x="30.5" y="8" width="8" height="35" rx="1.5" fill="#fbbf24" stroke="#14161a" strokeWidth="2.2" />
          <rect x="39.5" y="16" width="7.5" height="27" rx="1.5" fill="#fef08a" stroke="#14161a" strokeWidth="2" />
          <rect x="48" y="25" width="5.5" height="18" rx="1.2" fill="#eab308" stroke="#14161a" strokeWidth="1.8" />
          <rect x="13" y="34" width="41" height="4" rx="1" fill="#b45309" stroke="#14161a" strokeWidth="1.4" />
        </g>
      )}
      {id === 'coil_rail_lance' && (
        <g transform="rotate(-30 32 32)">
          <rect x="6" y="27" width="46" height="10" rx="2.5" fill="#0f172a" stroke="#14161a" strokeWidth="2.4" />
          <rect x="16" y="30" width="38" height="4" rx="1" fill="#38bdf8" />
          <polygon points="50,26 61,32 50,38" fill="#7dd3fc" stroke="#14161a" strokeWidth="2" strokeLinejoin="round" />
          <rect x="16" y="24" width="4.5" height="16" rx="1" fill="#f59e0b" stroke="#14161a" strokeWidth="1.6" />
          <rect x="26" y="24" width="4.5" height="16" rx="1" fill="#f59e0b" stroke="#14161a" strokeWidth="1.6" />
          <rect x="36" y="24" width="4.5" height="16" rx="1" fill="#f59e0b" stroke="#14161a" strokeWidth="1.6" />
          <circle cx="11" cy="32" r="2.8" fill="#f43f5e" />
        </g>
      )}
      {id === 'scrap_vortex_disc' && (
        <g>
          <polygon points="32,7 37,16 49,13 46,25 57,32 46,39 49,51 37,48 32,57 27,48 15,51 18,39 7,32 18,25 15,13 27,16" fill="#64748b" stroke="#14161a" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="16" fill="#334155" stroke="#14161a" strokeWidth="2.2" />
          <path d="M21 26 A12 12 0 0 1 43 26" fill="none" stroke="#f43f5e" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M43 38 A12 12 0 0 1 21 38" fill="none" stroke="#38bdf8" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="32" cy="32" r="7.5" fill="#0f172a" stroke="#14161a" strokeWidth="1.8" />
          <circle cx="32" cy="32" r="4" fill="#7dd3fc" />
        </g>
      )}
      {id === 'shuriken_flock' && (
        <g>
          <g transform="translate(26 30)">
            <polygon points="0,-19 5,-6 19,0 5,6 0,19 -5,6 -19,0 -5,-6" fill="#fff1f2" stroke="#14161a" strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="0,-16 4,-4 0,0" fill="#e11d48" />
            <polygon points="16,0 4,4 0,0" fill="#e11d48" />
            <polygon points="0,16 -4,4 0,0" fill="#e11d48" />
            <polygon points="-16,0 -4,-4 0,0" fill="#e11d48" />
            <circle cx="0" cy="0" r="3.5" fill="#18181b" stroke="#fb7185" strokeWidth="1.2" />
          </g>
          <g transform="translate(46 43) rotate(22) scale(0.58)">
            <polygon points="0,-19 5,-6 19,0 5,6 0,19 -5,6 -19,0 -5,-6" fill="#ffe4e6" stroke="#14161a" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="0" cy="0" r="4" fill="#e11d48" />
          </g>
          <g transform="translate(47 16) rotate(-18) scale(0.42)">
            <polygon points="0,-19 5,-6 19,0 5,6 0,19 -5,6 -19,0 -5,-6" fill="#fff1f2" stroke="#14161a" strokeWidth="3.5" strokeLinejoin="round" />
            <circle cx="0" cy="0" r="4" fill="#e11d48" />
          </g>
        </g>
      )}
      {id === 'paper_crane_swarm' && (
        <g>
          <polygon points="56,22 30,30 14,12 24,33" fill="#ffe4e6" stroke="#14161a" strokeWidth="2.4" strokeLinejoin="round" />
          <polygon points="56,22 38,38 24,33" fill="#fda4af" stroke="#14161a" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="24,33 10,48 31,40" fill="#fff1f2" stroke="#14161a" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="34,29 22,52 14,34" fill="#fb7185" stroke="#14161a" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="56,22 48,18 44,26" fill="#e11d48" stroke="#14161a" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="20,16 12,13 18,22" fill="#e11d48" stroke="#14161a" strokeWidth="1.2" />
        </g>
      )}
      {id === 'folded_katana' && (
        <g transform="rotate(-40 32 32)">
          <rect x="6" y="29" width="16" height="6" rx="1.5" fill="#e11d48" stroke="#14161a" strokeWidth="2.2" />
          <path d="M9 29 L13 35 M14 29 L18 35" stroke="#14161a" strokeWidth="1.8" />
          <rect x="21" y="24" width="4.5" height="16" rx="1.2" fill="#fbbf24" stroke="#14161a" strokeWidth="2" />
          <path d="M25.5 27.5 Q44 26.5 59 30 L55 34 Q42 35 25.5 34.5 Z" fill="#f8fafc" stroke="#14161a" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M26 32.5 Q34 31 41 33 Q48 31.5 55 33" fill="none" stroke="#fda4af" strokeWidth="1.6" />
        </g>
      )}
      {id === 'kabuto_fan' && (
        <g transform="rotate(-22 32 36)">
          <path d="M32 52 L10 18 A28 28 0 0 1 54 18 Z" fill="#f43f5e" stroke="#14161a" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M32 52 L17 20 A22 22 0 0 1 47 20 Z" fill="#fff1f2" stroke="#e11d48" strokeWidth="1.4" />
          <circle cx="32" cy="24" r="6.5" fill="#e11d48" stroke="#14161a" strokeWidth="1.5" />
          <path d="M32 52 L21 15 M32 52 L32 12 M32 52 L43 15" stroke="#14161a" strokeWidth="1.8" />
          <circle cx="32" cy="52" r="3.4" fill="#fbbf24" stroke="#14161a" strokeWidth="1.8" />
        </g>
      )}
      {id === 'baguette_mortar' && (
        <g transform="rotate(-30 32 32)">
          <rect x="8" y="21" width="48" height="22" rx="11" fill="#d97706" stroke="#14161a" strokeWidth="2.8" />
          <ellipse cx="32" cy="27" rx="18" ry="4" fill="#fbbf24" opacity="0.65" />
          <path d="M18 22 L24 32 M28 21 L34 32 M38 22 L44 32" stroke="#92400e" strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="52" cy="32" rx="5" ry="9.5" fill="#451a03" stroke="#14161a" strokeWidth="2.2" />
          <ellipse cx="52" cy="32" rx="2.5" ry="5.5" fill="#fb923c" />
          <rect x="12" y="38" width="12" height="5" rx="1.5" fill="#78350f" stroke="#14161a" strokeWidth="1.8" />
        </g>
      )}
      {id === 'pizza_cutter' && (
        <g transform="rotate(-36 32 32)">
          <rect x="7" y="27" width="24" height="10" rx="5" fill="#ef4444" stroke="#14161a" strokeWidth="2.4" />
          <rect x="27" y="28.5" width="11" height="7" rx="1.5" fill="#f59e0b" stroke="#14161a" strokeWidth="2" />
          <circle cx="44" cy="32" r="14" fill="#e2e8f0" stroke="#14161a" strokeWidth="2.6" />
          <circle cx="44" cy="32" r="10.2" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.4" />
          <path d="M35 28 A10 10 0 0 1 48 22" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M31 29 L44 32 L31 35 Z" fill="#64748b" stroke="#14161a" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="44" cy="32" r="3.2" fill="#f59e0b" stroke="#14161a" strokeWidth="1.6" />
        </g>
      )}
      {id === 'anchor_flail' && (
        <g>
          <path d="M9 52 L17 44 M21 40 L28 33" stroke="#14161a" strokeWidth="5.4" strokeLinecap="round" />
          <path d="M9 52 L17 44 M21 40 L28 33" stroke="#94a3b8" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="19" cy="42" r="3.4" fill="none" stroke="#14161a" strokeWidth="2.6" />
          <circle cx="19" cy="42" r="3.4" fill="none" stroke="#cbd5e1" strokeWidth="1.2" />
          <g transform="translate(36 28) rotate(45)">
            <circle cx="0" cy="-16" r="4.5" fill="none" stroke="#14161a" strokeWidth="4" />
            <circle cx="0" cy="-16" r="4.5" fill="none" stroke="#fbbf24" strokeWidth="2" />
            <rect x="-11" y="-11" width="22" height="5" rx="2" fill="#fbbf24" stroke="#14161a" strokeWidth="2" />
            <rect x="-3.5" y="-11" width="7" height="24" rx="2" fill="#475569" stroke="#14161a" strokeWidth="2.2" />
            <path d="M-17 4 Q0 24 17 4 L11 8 Q0 16 -11 8 Z" fill="#475569" stroke="#14161a" strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="-18,3 -12,-3 -11,7" fill="#94a3b8" stroke="#14161a" strokeWidth="1.6" />
            <polygon points="18,3 12,-3 11,7" fill="#94a3b8" stroke="#14161a" strokeWidth="1.6" />
          </g>
        </g>
      )}
      {id === 'broadside_cannon' && (
        <g transform="rotate(-16 32 32)">
          <rect x="10" y="21" width="38" height="22" rx="6" fill="#334155" stroke="#14161a" strokeWidth="2.6" />
          <rect x="44" y="18.5" width="7" height="27" rx="2" fill="#f59e0b" stroke="#14161a" strokeWidth="2.2" />
          <rect x="20" y="20.5" width="4.5" height="23" fill="#fbbf24" stroke="#14161a" strokeWidth="1.5" />
          <circle cx="10" cy="32" r="4.5" fill="#1e293b" stroke="#14161a" strokeWidth="2" />
          <path d="M16 19 Q14 12 20 10" fill="none" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="21" cy="9" r="3" fill="#fde047" />
          <rect x="14" y="40" width="24" height="7" rx="2" fill="#78350f" stroke="#14161a" strokeWidth="2" />
          <circle cx="20" cy="48" r="5" fill="#92400e" stroke="#14161a" strokeWidth="2" />
          <circle cx="34" cy="48" r="5" fill="#92400e" stroke="#14161a" strokeWidth="2" />
        </g>
      )}
      {id === 'harpoon_repeater' && (
        <g transform="rotate(-28 32 32)">
          <rect x="6" y="28" width="14" height="9" rx="2" fill="#78350f" stroke="#14161a" strokeWidth="2.2" />
          <rect x="16" y="25" width="24" height="14" rx="2.5" fill="#0d9488" stroke="#14161a" strokeWidth="2.4" />
          <rect x="20" y="28.5" width="16" height="4" rx="1" fill="#5eead4" />
          <line x1="38" y1="32" x2="52" y2="32" stroke="#14161a" strokeWidth="5.4" />
          <line x1="38" y1="32" x2="52" y2="32" stroke="#e2e8f0" strokeWidth="2.6" />
          <polygon points="60,32 45,23 48,32 45,41" fill="#e2e8f0" stroke="#14161a" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="22" y="39" width="6" height="9" rx="1.5" fill="#fbbf24" stroke="#14161a" strokeWidth="1.8" />
        </g>
      )}
      {id === 'kraken_bell' && (
        <g>
          <path d="M27 12 A5 5 0 0 1 37 12" fill="none" stroke="#14161a" strokeWidth="4.6" />
          <path d="M27 12 A5 5 0 0 1 37 12" fill="none" stroke="#fbbf24" strokeWidth="2.2" />
          <path d="M16 44 Q18 16 32 14 Q46 16 48 44 L54 48 L10 48 Z" fill="#0f766e" stroke="#14161a" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M21 43 Q23 22 32 19" fill="none" stroke="#5eead4" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
          <rect x="13" y="42" width="38" height="4.5" rx="2" fill="#fbbf24" stroke="#14161a" strokeWidth="1.6" />
          <circle cx="32" cy="52" r="5" fill="#c084fc" stroke="#14161a" strokeWidth="2" />
          <circle cx="32" cy="31" r="6" fill="#c084fc" stroke="#14161a" strokeWidth="1.8" />
          <circle cx="32" cy="31" r="2.6" fill="#1e1b4b" />
        </g>
      )}
      {id === 'helios_beam_lance' && (
        <g transform="rotate(-36 32 32)">
          <rect x="6" y="28.5" width="36" height="7" rx="2" fill="#fbbf24" stroke="#14161a" strokeWidth="2.2" />
          <rect x="10" y="30.5" width="28" height="3" fill="#fef08a" />
          <polygon points="36,20 44,32 36,44 31,32" fill="#f59e0b" stroke="#14161a" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="40,25 60,32 40,39" fill="#ffffff" stroke="#f59e0b" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="42,29 56,32 42,35" fill="#fde047" />
          <circle cx="36" cy="32" r="4" fill="#7dd3fc" stroke="#14161a" strokeWidth="1.4" />
        </g>
      )}
      {id === 'prism_chakram' && (
        <g>
          <circle cx="32" cy="32" r="20" fill="none" stroke="#14161a" strokeWidth="10" />
          <circle cx="32" cy="32" r="20" fill="none" stroke="#7dd3fc" strokeWidth="5.8" />
          <path d="M16 20 A20 20 0 0 1 48 20" fill="none" stroke="#fde047" strokeWidth="5" strokeLinecap="round" />
          <path d="M48 44 A20 20 0 0 1 16 44" fill="none" stroke="#f472b6" strokeWidth="5" strokeLinecap="round" />
          <polygon points="32,6 35,14 29,14" fill="#ffffff" stroke="#14161a" strokeWidth="1.5" />
          <polygon points="58,32 50,35 50,29" fill="#ffffff" stroke="#14161a" strokeWidth="1.5" />
          <polygon points="32,58 29,50 35,50" fill="#ffffff" stroke="#14161a" strokeWidth="1.5" />
          <polygon points="6,32 14,29 14,35" fill="#ffffff" stroke="#14161a" strokeWidth="1.5" />
        </g>
      )}
      {id === 'vinyl_disc_launcher' && (
        <g>
          <circle cx="32" cy="32" r="21" fill="#1e1b4b" stroke="#14161a" strokeWidth="2.8" />
          <circle cx="32" cy="32" r="16.5" fill="none" stroke="#38bdf8" strokeWidth="1.4" opacity="0.65" />
          <circle cx="32" cy="32" r="13" fill="none" stroke="#e879f9" strokeWidth="1.4" opacity="0.7" />
          <circle cx="32" cy="32" r="8.5" fill="#e879f9" stroke="#14161a" strokeWidth="2" />
          <circle cx="32" cy="32" r="2.8" fill="#0f172a" />
          <path d="M16 18 L24 25 M48 46 L40 39" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
        </g>
      )}
      {id === 'mic_stand_scythe' && (
        <g transform="rotate(-18 32 32)">
          <rect x="8" y="29" width="44" height="5" rx="2" fill="#cbd5e1" stroke="#14161a" strokeWidth="2.2" />
          <circle cx="51" cy="31.5" r="6" fill="#334155" stroke="#38bdf8" strokeWidth="2" />
          <path d="M46 29 L56 29 M46 34 L56 34" stroke="#94a3b8" strokeWidth="1.2" />
          <path d="M44 29 Q46 7 18 11 Q34 15 36 29 Z" fill="#f472b6" stroke="#14161a" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M41 25 Q40 12 22 13" fill="none" stroke="#fbcfe8" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="6" y="27" width="6" height="9" rx="1.5" fill="#18181b" stroke="#e879f9" strokeWidth="1.6" />
        </g>
      )}
      {id === 'magma_bore_drill' && (
        <g transform="rotate(-24 32 32)">
          <rect x="6" y="20" width="20" height="24" rx="4" fill="#b45309" stroke="#14161a" strokeWidth="2.6" />
          <rect x="10" y="24" width="12" height="5" rx="1.5" fill="#44403c" />
          <rect x="10" y="35" width="12" height="5" rx="1.5" fill="#44403c" />
          <polygon points="25,18 60,32 25,46" fill="#f97316" stroke="#14161a" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M29 20 L35 44 M39 24 L44 40 M49 28 L52 36" stroke="#fef08a" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M29 20 L35 44 M39 24 L44 40 M49 28 L52 36" stroke="#7c2d12" strokeWidth="1" strokeLinecap="round" />
        </g>
      )}
      {id === 'seismic_fault_hammer' && (
        <g transform="rotate(-32 32 32)">
          <rect x="5" y="29" width="38" height="6" rx="2" fill="#78350f" stroke="#14161a" strokeWidth="2.2" />
          <rect x="34" y="10" width="20" height="44" rx="4" fill="#292524" stroke="#14161a" strokeWidth="2.8" />
          <rect x="36" y="12" width="16" height="40" rx="2.5" fill="none" stroke="#f97316" strokeWidth="2" />
          <path d="M37 22 L43 28 L49 20 M37 42 L44 36 L51 44" fill="none" stroke="#fef08a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M37 22 L43 28 L49 20 M37 42 L44 36 L51 44" fill="none" stroke="#f97316" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="4" y="27.5" width="5" height="9" rx="1.5" fill="#f97316" stroke="#14161a" strokeWidth="1.8" />
        </g>
      )}
    </svg>
  );
}

export function StructureIcon({ id, size = 42 }: { id: StructureId; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
      <rect x="10" y="10" width="44" height="44" rx="10" fill="#232830" stroke="#f5be41" strokeWidth="2.5" />
      {id === 'mine_layer' && (
        <g>
          <circle cx="32" cy="32" r="14" fill="#ff6e3a" stroke="#14161a" strokeWidth="2.6" />
          <circle cx="32" cy="32" r="6" fill="#ffe082" />
          <line x1="32" y1="13" x2="32" y2="18" stroke="#ffe082" strokeWidth="3" />
          <line x1="32" y1="46" x2="32" y2="51" stroke="#ffe082" strokeWidth="3" />
          <line x1="13" y1="32" x2="18" y2="32" stroke="#ffe082" strokeWidth="3" />
          <line x1="46" y1="32" x2="51" y2="32" stroke="#ffe082" strokeWidth="3" />
        </g>
      )}
      {id === 'healing_fountain' && (
        <g>
          <ellipse cx="32" cy="40" rx="16" ry="9" fill="#4eb8ff" stroke="#14161a" strokeWidth="2.2" />
          <path d="M27 38 L27 24 L37 24 L37 38 Z" fill="#cfd6de" stroke="#14161a" strokeWidth="2" />
          <rect x="29" y="15" width="6" height="16" rx="1.5" fill="#7ce85b" />
          <rect x="24" y="20" width="16" height="6" rx="1.5" fill="#7ce85b" />
        </g>
      )}
      {id === 'frost_totem' && (
        <g>
          <polygon points="32,12 46,32 38,50 26,50 18,32" fill="#73e2ff" stroke="#14161a" strokeWidth="2.6" />
          <polygon points="32,18 39,32 32,44 25,32" fill="#e6faff" />
        </g>
      )}
      {id === 'bumper_pad' && (
        <g>
          <circle cx="32" cy="32" r="16" fill="#f5be41" stroke="#14161a" strokeWidth="2.8" />
          <circle cx="32" cy="32" r="9" fill="#ff6478" stroke="#14161a" strokeWidth="2" />
          <circle cx="32" cy="32" r="3.5" fill="#fff6cc" />
        </g>
      )}
      {id === 'magnet_spire' && (
        <g>
          <path d="M20 22 L20 35 A12 12 0 0 0 44 35 L44 22" fill="none" stroke="#c385ff" strokeWidth="8" />
          <rect x="16" y="16" width="8" height="8" rx="1.5" fill="#ff5c72" stroke="#14161a" strokeWidth="2" />
          <rect x="40" y="16" width="8" height="8" rx="1.5" fill="#63bfff" stroke="#14161a" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

export function ArchitectItemIcon({ id, size = 36 }: { id: ArchitectItemId; size?: number }) {
  const props = { size, className: 'text-white drop-shadow' };
  switch (id) {
    case 'arch_dual_barrel': return <Gauge {...props} />;
    case 'arch_cryo_coolant': return <Snowflake {...props} />;
    case 'arch_overdrive_gyro': return <Zap {...props} />;
    case 'arch_vampire_syphon': return <Heart {...props} />;
    case 'arch_tesla_cap': return <Sparkles {...props} />;
    case 'arch_mortar_mount': return <Bomb {...props} />;
    case 'arch_titanium_hull': return <Shield {...props} />;
    case 'arch_piercing_cores': return <Swords {...props} />;
    case 'arch_repair_bots': return <Wrench {...props} />;
    case 'arch_nuclear_core': return <Atom {...props} />;
    case 'arch_brass_bolts': return <Cog {...props} />;
    case 'arch_rubber_mounts': return <Shield {...props} />;
    case 'arch_sight_glass': return <Gem {...props} />;
    case 'arch_patch_kit': return <HeartHandshake {...props} />;
    case 'arch_copper_winding': return <Zap {...props} />;
  }
}

export function ItemIcon({ icon, color, size = 24 }: { icon: ItemIconKey; color: string; size?: number }) {
  const props = { size, style: { color }, className: 'drop-shadow' };
  switch (icon) {
    case 'shield':
    case 'shell': return <Shield {...props} />;
    case 'tea':
    case 'clover': return <Clover {...props} />;
    case 'paw': return <PawPrint {...props} />;
    case 'seed':
    case 'coin': return <Sprout {...props} />;
    case 'magnet': return <Magnet {...props} />;
    case 'claw':
    case 'spike': return <Swords {...props} />;
    case 'dew': return <Droplets {...props} />;
    case 'fang':
    case 'berry': return <Heart {...props} />;
    case 'whisker':
    case 'flame': return <Flame {...props} />;
    case 'crown': return <Crown {...props} />;
    case 'zap': return <Zap {...props} />;
    case 'frost': return <Snowflake {...props} />;
    case 'bomb': return <Bomb {...props} />;
    case 'reactor': return <Atom {...props} />;
    case 'vault': return <Landmark {...props} />;
    case 'chalice': return <Wine {...props} />;
    case 'overclock': return <Gauge {...props} />;
    case 'feather': return <Feather {...props} />;
    case 'boot': return <Footprints {...props} />;
    case 'thorn': return <Swords {...props} />;
    case 'potion': return <HeartHandshake {...props} />;
    case 'skull':
    case 'idol': return <Skull {...props} />;
    case 'gear': return <Cog {...props} />;
    case 'moon': return <Moon {...props} />;
    case 'gem':
    case 'prism': return <Gem {...props} />;
    case 'heart_shield': return <HeartHandshake {...props} />;
    case 'wrench': return <Wrench {...props} />;
    case 'phantom': return <Ghost {...props} />;
    case 'cards': return <Sparkles {...props} />;
    case 'mask': return <Ghost {...props} />;
    case 'dice': return <Atom {...props} />;
    case 'gasoline': return <Flame {...props} />;
    case 'flask': return <Wine {...props} />;
    case 'vial': return <Droplets {...props} />;
    case 'brew': return <Sparkles {...props} />;
    case 'heart_drop': return <Droplets {...props} />;
    case 'bandaid': return <HeartHandshake {...props} />;
    case 'elixir': return <Wine {...props} />;
    case 'amulet': return <Gem {...props} />;
    case 'leaf_heart': return <Sprout {...props} />;
    case 'note': return <Sparkles {...props} />;
    case 'scroll': return <Feather {...props} />;
    case 'baton': return <Zap {...props} />;
    case 'crane': return <Feather {...props} />;
    case 'blade': return <Swords {...props} />;
    case 'foil': return <Crown {...props} />;
    case 'compass': return <Gauge {...props} />;
    case 'ink': return <Droplets {...props} />;
    case 'pearl': return <Gem {...props} />;
    default: return <Sparkles {...props} />;
  }
}
