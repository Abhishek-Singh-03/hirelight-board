export function ElderOakPortrait({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Elder Oak">
      <circle cx="40" cy="40" r="37" fill="#E8F3E5" stroke="#1F5E3B" strokeWidth="3" />
      <path d="M22 68 L28 32 L52 32 L58 68 Z" fill="#6E472B" stroke="#1B2E22" strokeWidth="2.2" />
      <circle cx="40" cy="24" r="18" fill="#2C7A4B" stroke="#1B2E22" strokeWidth="2.2" />
      <circle cx="28" cy="28" r="11" fill="#3B945E" stroke="#1B2E22" strokeWidth="2" />
      <circle cx="52" cy="28" r="11" fill="#3B945E" stroke="#1B2E22" strokeWidth="2" />
      <circle cx="35" cy="42" r="2.2" fill="#1B2E22" />
      <circle cx="45" cy="42" r="2.2" fill="#1B2E22" />
      <path d="M32 50 Q40 58 48 50 L44 64 L36 64 Z" fill="#F4EFE0" stroke="#1B2E22" strokeWidth="1.8" />
    </svg>
  );
}

export function PipPortrait({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Pip">
      <circle cx="40" cy="40" r="37" fill="#FEF7DC" stroke="#B47B05" strokeWidth="3" />
      <polygon points="22,30 16,12 34,22" fill="#E69D14" stroke="#1B2E22" strokeWidth="2.2" />
      <polygon points="58,30 64,12 46,22" fill="#E69D14" stroke="#1B2E22" strokeWidth="2.2" />
      <ellipse cx="40" cy="44" rx="20" ry="18" fill="#F59E0B" stroke="#1B2E22" strokeWidth="2.2" />
      <ellipse cx="40" cy="48" rx="13" ry="11" fill="#FEF3C7" />
      <circle cx="33" cy="40" r="2.8" fill="#1B2E22" />
      <circle cx="47" cy="40" r="2.8" fill="#1B2E22" />
      <circle cx="40" cy="46" r="2.5" fill="#1B2E22" />
      <path d="M36 51 Q40 54 44 51" stroke="#1B2E22" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function BytePortrait({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Byte">
      <circle cx="40" cy="40" r="37" fill="#E0F2FE" stroke="#0369A1" strokeWidth="3" />
      <line x1="40" y1="14" x2="40" y2="23" stroke="#1B2E22" strokeWidth="2.5" />
      <circle cx="40" cy="12" r="3.5" fill="#38BDF8" stroke="#1B2E22" strokeWidth="2" />
      <rect x="22" y="23" width="36" height="28" rx="8" fill="#94A3B8" stroke="#1B2E22" strokeWidth="2.4" />
      <rect x="28" y="30" width="24" height="12" rx="4" fill="#0F172A" />
      <circle cx="35" cy="36" r="2.5" fill="#38BDF8" />
      <circle cx="45" cy="36" r="2.5" fill="#38BDF8" />
      <rect x="28" y="53" width="24" height="16" rx="5" fill="#64748B" stroke="#1B2E22" strokeWidth="2.2" />
    </svg>
  );
}

export function GuardianBossPortrait({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Maze Guardian">
      <circle cx="40" cy="40" r="37" fill="#FFEDD5" stroke="#C2410C" strokeWidth="3" />
      <polygon points="24,24 32,12 40,20 48,12 56,24" fill="#FACC15" stroke="#1B2E22" strokeWidth="2" />
      <rect x="20" y="22" width="40" height="42" rx="10" fill="#57534E" stroke="#1B2E22" strokeWidth="2.5" />
      <polygon points="28,36 37,39 28,42" fill="#F97316" />
      <polygon points="52,36 43,39 52,42" fill="#F97316" />
      <rect x="29" y="50" width="22" height="5" rx="2" fill="#292524" />
    </svg>
  );
}
