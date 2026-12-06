import { CharacterAvatarSvg } from "./CharacterAvatarSvg";

export function ForestHeroIllustration() {
  return (
    <div className="relative w-full overflow-hidden rounded-2xl border-[3px] border-[#244731] shadow-[0_8px_0_#142c1d] bg-[#bce4ec]">
      <svg
        viewBox="0 0 720 400"
        className="w-full h-auto block"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Python Forest Fantasy Entrance"
      >
        {/* Sky & Sun */}
        <defs>
          <linearGradient id="cvSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8BD3E6" />
            <stop offset="100%" stopColor="#DFF4EA" />
          </linearGradient>
        </defs>
        <rect width="720" height="400" fill="url(#cvSky)" />
        <circle cx="585" cy="76" r="38" fill="#FDE047" opacity="0.9" />
        <circle cx="585" cy="76" r="52" fill="#FDE047" opacity="0.22" />

        {/* Distant Misty Ridges */}
        <path d="M0 245 Q130 165 260 225 T540 205 T720 230 L720 400 L0 400 Z" fill="#63A375" />
        <path d="M0 270 Q180 205 360 255 T720 245 L720 400 L0 400 Z" fill="#3B8253" />

        {/* Foreground Forest Meadow */}
        <path d="M0 295 Q240 265 480 295 T720 285 L720 400 L0 400 Z" fill="#2A6B43" />

        {/* Winding Sunlit Stone Path */}
        <path d="M295 400 C310 340, 390 330, 365 275 L415 275 C445 335, 375 350, 385 400 Z" fill="#E9D6AE" stroke="#7A5A3A" strokeWidth="2.5" />

        {/* River & Wooden Bridge */}
        <path d="M0 338 Q160 318 320 345 T720 330 L720 365 Q520 375 310 370 T0 368 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
        <rect x="315" y="328" width="96" height="46" rx="4" fill="#8B5A36" stroke="#2D1B0E" strokeWidth="2.5" />
        <line x1="335" y1="328" x2="335" y2="374" stroke="#5C3A21" strokeWidth="2" />
        <line x1="358" y1="328" x2="358" y2="374" stroke="#5C3A21" strokeWidth="2" />
        <line x1="382" y1="328" x2="382" y2="374" stroke="#5C3A21" strokeWidth="2" />
        <line x1="400" y1="328" x2="400" y2="374" stroke="#5C3A21" strokeWidth="2" />

        {/* Cozy Village Workshop House */}
        <g transform="translate(490, 190)">
          <rect x="18" y="34" width="94" height="62" rx="4" fill="#F5E8C7" stroke="#2B4D37" strokeWidth="2.5" />
          <polygon points="8,38 65,0 122,38" fill="#B45309" stroke="#2B4D37" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="86" y="4" width="14" height="22" fill="#78350F" stroke="#2B4D37" strokeWidth="2" />
          <rect x="52" y="58" width="26" height="38" rx="3" fill="#6E472B" stroke="#2B4D37" strokeWidth="2" />
          <circle cx="72" cy="78" r="2.5" fill="#FACC15" />
          <rect x="28" y="54" width="16" height="16" rx="2" fill="#7DD3FC" stroke="#2B4D37" strokeWidth="2" />
        </g>

        {/* Stone Maze Archway Left */}
        <g transform="translate(88, 185)">
          <path d="M12 95 L12 36 A36 36 0 0 1 84 36 L84 95 L66 95 L66 42 A18 18 0 0 0 30 42 L30 95 Z" fill="#64748B" stroke="#1E293B" strokeWidth="2.5" />
          <ellipse cx="48" cy="58" rx="14" ry="26" fill="#38BDF8" opacity="0.55" />
          <ellipse cx="48" cy="58" rx="8" ry="18" fill="#E0F2FE" opacity="0.85" />
        </g>

        {/* Layered Fantasy Pine & Oak Trees */}
        <g transform="translate(22, 155)">
          <rect x="26" y="88" width="14" height="44" fill="#5C3A21" stroke="#1B2E22" strokeWidth="2" />
          <polygon points="33,0 4,56 62,56" fill="#1F5E3B" stroke="#1B2E22" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="33,28 0,92 66,92" fill="#2C7A4B" stroke="#1B2E22" strokeWidth="2.5" strokeLinejoin="round" />
        </g>

        <g transform="translate(625, 165)">
          <rect x="24" y="86" width="12" height="42" fill="#5C3A21" stroke="#1B2E22" strokeWidth="2" />
          <circle cx="30" cy="52" r="28" fill="#1F5E3B" stroke="#1B2E22" strokeWidth="2.5" />
          <circle cx="16" cy="64" r="18" fill="#2C7A4B" stroke="#1B2E22" strokeWidth="2" />
          <circle cx="44" cy="64" r="18" fill="#2C7A4B" stroke="#1B2E22" strokeWidth="2" />
        </g>

        {/* Glowing Signpost */}
        <g transform="translate(230, 260)">
          <rect x="16" y="20" width="6" height="36" fill="#5C3A21" stroke="#1B2E22" strokeWidth="2" />
          <rect x="0" y="6" width="38" height="18" rx="3" fill="#F3E8CF" stroke="#1B2E22" strokeWidth="2" />
          <text x="19" y="18" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#1B2E22">MAZE</text>
        </g>
      </svg>

      {/* Player hero standing near the path */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 pointer-events-none flex flex-col items-center">
        <CharacterAvatarSvg
          baseStyle="forest-scout"
          hairStyle="spiky-chestnut"
          outfitStyle="emerald-tunic"
          accessoryStyle="oak-glasses"
          size={86}
          mood="idle"
        />
      </div>
    </div>
  );
}
