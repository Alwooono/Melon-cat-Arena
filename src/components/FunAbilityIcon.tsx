import { FunAbilityId } from '../game/types';

interface FunAbilityIconProps {
  id: FunAbilityId;
  size?: number;
}

/** High-detail bespoke SVG models for all 10 Carnival Fun Shop abilities. */
export function FunAbilityIcon({ id, size = 56 }: FunAbilityIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]"
    >
      {id === 'confetti_blink' && (
        <g>
          {/* Party Popper Cone */}
          <path d="M14 50 L24 22 L42 40 Z" fill="#f5be41" stroke="#2b1016" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M19 36 L34 45 L38 41 L22 27 Z" fill="#e11d48" />
          <ellipse cx="33" cy="31" rx="12.5" ry="6" transform="rotate(-45 33 31)" fill="#3b0f1b" stroke="#2b1016" strokeWidth="2.5" />
          {/* Ribbons & Confetti Burst */}
          <path d="M35 24 Q42 12 52 14" stroke="#38bdf8" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M40 29 Q54 22 58 30" stroke="#4ade80" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M30 20 Q28 8 38 7" stroke="#ff6ba9" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="44" y="8" width="6" height="6" rx="1" transform="rotate(25 47 11)" fill="#ffd166" stroke="#2b1016" strokeWidth="1.4" />
          <rect x="51" y="34" width="6" height="5" rx="1" transform="rotate(-18 54 36)" fill="#ff6ba9" stroke="#2b1016" strokeWidth="1.4" />
          <circle cx="48" cy="21" r="3.2" fill="#f8fafc" stroke="#2b1016" strokeWidth="1.4" />
          <circle cx="24" cy="11" r="2.8" fill="#a855f7" stroke="#2b1016" strokeWidth="1.4" />
        </g>
      )}

      {id === 'pie_toss' && (
        <g>
          {/* Scalloped Metal Pie Tin */}
          <path d="M8 38 L14 52 H50 L56 38 Z" fill="#94a3b8" stroke="#1e293b" strokeWidth="2.6" strokeLinejoin="round" />
          <ellipse cx="32" cy="38" rx="25" ry="8" fill="#cbd5e1" stroke="#1e293b" strokeWidth="2.4" />
          {/* Golden Crust Rim */}
          <path d="M10 37 Q15 30 20 35 Q25 28 32 34 Q39 28 44 35 Q49 30 54 37" fill="#d97706" stroke="#78350f" strokeWidth="2" />
          {/* Tall Whipped Cream Swirl */}
          <path d="M13 36 C13 24 22 20 32 20 C42 20 51 24 51 36 Z" fill="#fffdf7" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M19 25 C21 15 29 13 34 10 C32 16 44 16 45 26 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Cherry on Top */}
          <circle cx="33" cy="14" r="5" fill="#e11d48" stroke="#4c0519" strokeWidth="2" />
          <circle cx="31.5" cy="12.5" r="1.4" fill="#fecdd3" />
          <path d="M34 9 Q39 4 44 6" stroke="#166534" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {id === 'bouncy_balloon' && (
        <g>
          {/* String */}
          <path d="M32 45 Q26 51 35 55 Q39 58 31 61" stroke="#ffe3a3" strokeWidth="2.4" strokeLinecap="round" />
          {/* Knot */}
          <path d="M29 44 L35 44 L33 48 L31 48 Z" fill="#be185d" stroke="#2b1016" strokeWidth="1.6" />
          {/* Main Glossy Balloon */}
          <ellipse cx="32" cy="26" rx="18" ry="20" fill="#ff5ca8" stroke="#2b1016" strokeWidth="2.6" />
          {/* Highlight Sheen */}
          <path d="M21 15 C19 20 19 25 22 30" stroke="#ffe4f2" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="24" cy="11" r="2.2" fill="#fff" />
          {/* Carnival Stripe */}
          <path d="M32 7 C40 16 40 36 32 44" stroke="#fbcfe8" strokeWidth="2.2" strokeDasharray="3 4" opacity="0.7" />
        </g>
      )}

      {id === 'banana_peel' && (
        <g>
          {/* Ground Slip Shadow */}
          <ellipse cx="32" cy="52" rx="22" ry="6" fill="#000000" opacity="0.28" />
          {/* Back Peel Flap */}
          <path d="M30 26 C26 32 24 44 10 47 C18 40 20 30 24 24 Z" fill="#eab308" stroke="#422006" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Right Peel Flap */}
          <path d="M34 26 C40 32 42 44 55 46 C46 39 43 30 38 24 Z" fill="#facc15" stroke="#422006" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Front Center Peel Flap */}
          <path d="M27 26 C29 36 28 48 32 54 C36 48 35 36 37 26 Z" fill="#fef08a" stroke="#422006" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Inner Banana Stem */}
          <path d="M27 26 C27 16 29 11 32 10 C35 11 37 16 37 26 Z" fill="#fef9c3" stroke="#422006" strokeWidth="2.2" />
          <rect x="29" y="6" width="6" height="5" rx="1.5" fill="#713f12" stroke="#422006" strokeWidth="1.6" />
          {/* Slip Motion Lines */}
          <path d="M12 24 Q16 20 20 24" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
          <path d="M44 21 Q48 17 52 21" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
        </g>
      )}

      {id === 'sparkler_spin' && (
        <g>
          {/* Metal Wand */}
          <line x1="12" y1="54" x2="36" y2="28" stroke="#94a3b8" strokeWidth="4.2" strokeLinecap="round" />
          <line x1="25" y1="40" x2="36" y2="28" stroke="#f97316" strokeWidth="6" strokeLinecap="round" />
          {/* Radiant Golden Spark Burst */}
          <polygon points="38,26 42,6 44,21 59,15 47,26 60,36 44,32 45,48 37,33 24,41 32,27 19,17 34,22" fill="#ffd166" stroke="#c2410c" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="38" cy="26" r="7" fill="#fffdf7" />
          <circle cx="38" cy="26" r="3.5" fill="#fb923c" />
        </g>
      )}

      {id === 'springboard_slam' && (
        <g>
          {/* Steel Base Plate */}
          <rect x="12" y="50" width="40" height="7" rx="2" fill="#475569" stroke="#0f172a" strokeWidth="2.4" />
          {/* Coiled Brass Spring */}
          <path d="M19 50 L45 43 L19 36 L45 29 L21 22" stroke="#f5be41" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M19 50 L45 43 L19 36 L45 29 L21 22" stroke="#fff3c4" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Striped Launch Pad */}
          <rect x="8" y="13" width="48" height="11" rx="4" fill="#0d9488" stroke="#042f2e" strokeWidth="2.5" />
          <rect x="16" y="13" width="8" height="11" fill="#5eead4" />
          <rect x="32" y="13" width="8" height="11" fill="#5eead4" />
          <path d="M32 3 L26 10 H38 Z" fill="#fef08a" stroke="#422006" strokeWidth="1.6" strokeLinejoin="round" />
        </g>
      )}

      {id === 'trick_mirror_clone' && (
        <g>
          {/* Ornate Gold Vanity Mirror Frame */}
          <rect x="15" y="9" width="34" height="44" rx="17" fill="#f5be41" stroke="#451a03" strokeWidth="2.6" />
          {/* Reflective Mirror Glass */}
          <rect x="20" y="14" width="24" height="34" rx="12" fill="#e9d5ff" stroke="#7e22ce" strokeWidth="2" />
          {/* Diagonal Mirror Gleam */}
          <path d="M22 28 L34 15 L40 15 L22 35 Z" fill="#ffffff" opacity="0.7" />
          {/* Twin Decoy Cat Silhouette Inside */}
          <circle cx="32" cy="30" r="8" fill="#7e22ce" />
          <path d="M25 25 L26 18 L31 23 Z" fill="#7e22ce" />
          <path d="M39 25 L38 18 L33 23 Z" fill="#7e22ce" />
          <circle cx="29" cy="29" r="1.6" fill="#fef08a" />
          <circle cx="35" cy="29" r="1.6" fill="#fef08a" />
          {/* Handle / Stand */}
          <rect x="28" y="52" width="8" height="7" rx="2" fill="#d97706" stroke="#451a03" strokeWidth="2" />
        </g>
      )}

      {id === 'firework_volley' && (
        <g>
          {/* Wooden Guide Sticks */}
          <line x1="12" y1="54" x2="26" y2="28" stroke="#78350f" strokeWidth="2.8" />
          <line x1="25" y1="57" x2="36" y2="26" stroke="#78350f" strokeWidth="2.8" />
          <line x1="39" y1="58" x2="48" y2="30" stroke="#78350f" strokeWidth="2.8" />
          {/* Left Blue Rocket */}
          <g transform="rotate(24 26 26)">
            <rect x="20" y="18" width="12" height="22" rx="2" fill="#38bdf8" stroke="#0f172a" strokeWidth="2.2" />
            <rect x="20" y="25" width="12" height="5" fill="#f8fafc" />
            <polygon points="26,7 18,18 34,18" fill="#e11d48" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
          </g>
          {/* Right Red Rocket */}
          <g transform="rotate(14 44 28)">
            <rect x="38" y="19" width="12" height="22" rx="2" fill="#fb7185" stroke="#0f172a" strokeWidth="2.2" />
            <rect x="38" y="27" width="12" height="5" fill="#fef08a" />
            <polygon points="44,8 36,19 52,19" fill="#facc15" stroke="#0f172a" strokeWidth="2.2" strokeLinejoin="round" />
          </g>
          {/* Sparks */}
          <circle cx="12" cy="54" r="3.5" fill="#fde047" />
          <circle cx="25" cy="57" r="3.5" fill="#fb923c" />
        </g>
      )}

      {id === 'cannonball_meteor' && (
        <g>
          {/* Blazing Meteor Tail */}
          <path d="M22 44 C10 34 8 18 14 6 C22 14 28 8 36 4 C34 14 44 10 52 16 C48 26 52 38 40 44 Z" fill="#f97316" stroke="#7c2d12" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M24 41 C18 33 17 21 22 14 C27 20 33 14 40 16 C38 24 44 28 38 40 Z" fill="#fde047" />
          {/* Heavy Cast-Iron Cannonball */}
          <circle cx="32" cy="40" r="16" fill="#1e293b" stroke="#090d16" strokeWidth="2.8" />
          <circle cx="32" cy="40" r="12" fill="#334155" />
          <circle cx="27" cy="34" r="4" fill="#94a3b8" opacity="0.7" />
          {/* Heated Glowing Rim */}
          <path d="M18 46 A16 16 0 0 0 46 46" stroke="#ff4d6d" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      )}

      {id === 'big_top_timestop' && (
        <g>
          {/* Top Pocket Watch Crown & Ring */}
          <rect x="28" y="6" width="8" height="7" rx="1.5" fill="#f5be41" stroke="#451a03" strokeWidth="2.2" />
          <circle cx="32" cy="6" r="4" stroke="#f5be41" strokeWidth="2.6" fill="none" />
          {/* Angled Side Winders */}
          <rect x="13" y="13" width="6" height="5" rx="1" transform="rotate(-40 16 15)" fill="#f5be41" stroke="#451a03" strokeWidth="1.8" />
          <rect x="45" y="13" width="6" height="5" rx="1" transform="rotate(40 48 15)" fill="#f5be41" stroke="#451a03" strokeWidth="1.8" />
          {/* Outer Ornate Brass Case */}
          <circle cx="32" cy="36" r="22" fill="#f5be41" stroke="#451a03" strokeWidth="2.8" />
          {/* Inner Cream Clock Dial */}
          <circle cx="32" cy="36" r="17" fill="#fffdf2" stroke="#78350f" strokeWidth="2" />
          {/* Hour Tick Marks */}
          <line x1="32" y1="21" x2="32" y2="25" stroke="#451a03" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="32" y1="47" x2="32" y2="51" stroke="#451a03" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="17" y1="36" x2="21" y2="36" stroke="#451a03" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="43" y1="36" x2="47" y2="36" stroke="#451a03" strokeWidth="2.4" strokeLinecap="round" />
          {/* Clock Hands */}
          <line x1="32" y1="36" x2="32" y2="24" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
          <line x1="32" y1="36" x2="41" y2="39" stroke="#e11d48" strokeWidth="2.6" strokeLinecap="round" />
          {/* Center Jewel Pin */}
          <circle cx="32" cy="36" r="2.8" fill="#a855f7" stroke="#1e293b" strokeWidth="1.4" />
        </g>
      )}
    </svg>
  );
}
