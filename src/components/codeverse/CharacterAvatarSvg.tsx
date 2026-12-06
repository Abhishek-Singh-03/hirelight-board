import { AccessoryStyle, CharacterBaseStyle, HairStyle, OutfitStyle } from "@/lib/codeverse/types";

interface CharacterAvatarSvgProps {
  baseStyle: CharacterBaseStyle;
  hairStyle: HairStyle;
  outfitStyle: OutfitStyle;
  accessoryStyle: AccessoryStyle;
  size?: number;
  mood?: "idle" | "celebrate";
  className?: string;
}

const SKIN_COLORS: Record<CharacterBaseStyle, { fill: string; shade: string }> = {
  "forest-scout": { fill: "#F6C89F", shade: "#E1A97C" },
  "oak-guardian": { fill: "#D49B6A", shade: "#B67D4E" },
};

const OUTFIT_COLORS: Record<OutfitStyle, { main: string; trim: string; cape: string }> = {
  "emerald-tunic": { main: "#1F6F43", trim: "#EAB308", cape: "#13472B" },
  "sky-cloak": { main: "#2A72A5", trim: "#FBBF24", cape: "#1C4F75" },
  "azure-hood": { main: "#386890", trim: "#7DD3FC", cape: "#23435E" },
  "arcane-robe": { main: "#6D3B8E", trim: "#FDE047", cape: "#4A2563" },
};

const HAIR_COLORS: Record<HairStyle, string> = {
  "spiky-chestnut": "#5E3720",
  "braided-willow": "#3D2B1F",
  "flame-hair": "#D95D24",
};

export function CharacterAvatarSvg({
  baseStyle,
  hairStyle,
  outfitStyle,
  accessoryStyle,
  size = 120,
  mood = "idle",
  className = "",
}: CharacterAvatarSvgProps) {
  const skin = SKIN_COLORS[baseStyle] || SKIN_COLORS["forest-scout"];
  const outfit = OUTFIT_COLORS[outfitStyle] || OUTFIT_COLORS["emerald-tunic"];
  const hairColor = HAIR_COLORS[hairStyle] || HAIR_COLORS["spiky-chestnut"];
  const bounceY = mood === "celebrate" ? -4 : 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Player Character Avatar"
    >
      {/* Ground shadow */}
      <ellipse cx="60" cy="110" rx="28" ry="6" fill="#123524" fillOpacity="0.22" />

      <g transform={`translate(0, ${bounceY})`}>
        {/* Cloak back */}
        <path
          d="M36 62 L28 102 L92 102 L84 62 Z"
          fill={outfit.cape}
          stroke="#1B2E22"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Boots */}
        <rect x="43" y="96" width="12" height="12" rx="4" fill="#4A2E1B" stroke="#1B2E22" strokeWidth="2.2" />
        <rect x="65" y="96" width="12" height="12" rx="4" fill="#4A2E1B" stroke="#1B2E22" strokeWidth="2.2" />

        {/* Tunic / Body */}
        <path
          d="M40 60 C40 54, 80 54, 80 60 L84 97 L36 97 Z"
          fill={outfit.main}
          stroke="#1B2E22"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Belt & Buckle */}
        <rect x="37" y="79" width="46" height="6" fill="#4A2E1B" stroke="#1B2E22" strokeWidth="1.8" />
        <rect x="55" y="78" width="10" height="8" rx="1.5" fill={outfit.trim} stroke="#1B2E22" strokeWidth="1.5" />

        {/* Arms */}
        <path
          d={mood === "celebrate" ? "M40 62 L24 44" : "M40 62 L30 82"}
          stroke={outfit.main}
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d={mood === "celebrate" ? "M40 62 L24 44" : "M40 62 L30 82"}
          stroke="#1B2E22"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx={mood === "celebrate" ? 23 : 30} cy={mood === "celebrate" ? 43 : 82} r="4.5" fill={skin.fill} stroke="#1B2E22" strokeWidth="2" />

        <path
          d={mood === "celebrate" ? "M80 62 L96 44" : "M80 62 L90 82"}
          stroke={outfit.main}
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d={mood === "celebrate" ? "M80 62 L96 44" : "M80 62 L90 82"}
          stroke="#1B2E22"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx={mood === "celebrate" ? 97 : 90} cy={mood === "celebrate" ? 43 : 82} r="4.5" fill={skin.fill} stroke="#1B2E22" strokeWidth="2" />

        {/* Accessory: Compass Satchel */}
        {accessoryStyle === "compass-satchel" && (
          <g>
            <line x1="44" y1="58" x2="78" y2="86" stroke="#754806" strokeWidth="3.5" />
            <circle cx="77" cy="86" r="7" fill="#EAB308" stroke="#1B2E22" strokeWidth="2" />
            <polygon points="77,81 79,86 77,91 75,86" fill="#C2410C" />
          </g>
        )}

        {/* Ears */}
        <circle cx="38" cy="40" r="5" fill={skin.shade} stroke="#1B2E22" strokeWidth="2" />
        <circle cx="82" cy="40" r="5" fill={skin.shade} stroke="#1B2E22" strokeWidth="2" />

        {/* Head */}
        <rect x="40" y="20" width="40" height="38" rx="18" fill={skin.fill} stroke="#1B2E22" strokeWidth="2.5" />

        {/* Cheeks */}
        <ellipse cx="47" cy="44" rx="3.2" ry="1.8" fill="#E98074" fillOpacity="0.65" />
        <ellipse cx="73" cy="44" rx="3.2" ry="1.8" fill="#E98074" fillOpacity="0.65" />

        {/* Eyes & Smile */}
        <circle cx="51" cy="39" r="3" fill="#1B2E22" />
        <circle cx="52" cy="38" r="1" fill="#FFFFFF" />
        <circle cx="69" cy="39" r="3" fill="#1B2E22" />
        <circle cx="70" cy="38" r="1" fill="#FFFFFF" />
        <path
          d={mood === "celebrate" ? "M54 46 Q60 53 66 46" : "M55 47 Q60 51 65 47"}
          stroke="#1B2E22"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Hair Styles */}
        {hairStyle === "spiky-chestnut" && (
          <path
            d="M38 34 C38 16, 82 16, 82 34 L77 25 L68 30 L60 20 L52 29 L44 25 Z"
            fill={hairColor}
            stroke="#1B2E22"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        )}
        {hairStyle === "braided-willow" && (
          <g>
            <path
              d="M38 36 C37 15, 83 15, 82 36 Q71 23 60 27 Q49 23 38 36 Z"
              fill={hairColor}
              stroke="#1B2E22"
              strokeWidth="2.2"
            />
            <circle cx="37" cy="48" r="4.5" fill={hairColor} stroke="#1B2E22" strokeWidth="2" />
            <circle cx="36" cy="56" r="4" fill={hairColor} stroke="#1B2E22" strokeWidth="2" />
          </g>
        )}
        {hairStyle === "flame-hair" && (
          <path
            d="M39 34 C37 14, 62 10, 68 15 C74 8, 84 18, 82 34 L73 24 L62 28 L55 18 L46 27 Z"
            fill={hairColor}
            stroke="#1B2E22"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        )}

        {/* Accessory: Scholar Spectacles */}
        {accessoryStyle === "oak-glasses" && (
          <g stroke="#1B2E22" strokeWidth="2" fill="rgba(255,255,255,0.28)">
            <circle cx="51" cy="39" r="6" />
            <circle cx="69" cy="39" r="6" />
            <line x1="57" y1="39" x2="63" y2="39" />
          </g>
        )}

        {/* Accessory: Guardian Circlet */}
        {accessoryStyle === "golden-crown" && (
          <g>
            <polygon
              points="44,21 48,11 55,17 60,9 65,17 72,11 76,21"
              fill="#FACC15"
              stroke="#1B2E22"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="60" cy="16" r="2.2" fill="#38BDF8" />
          </g>
        )}
      </g>
    </svg>
  );
}
