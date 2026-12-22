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
    default: return <Sparkles {...props} />;
  }
}
