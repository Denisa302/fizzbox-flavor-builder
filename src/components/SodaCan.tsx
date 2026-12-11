export function SodaCan({ colorVar, label, className = "" }: { colorVar: string; label: string; className?: string }) {
  const c = `var(${colorVar})`;
  return (
    <svg viewBox="0 0 100 160" className={className} role="img" aria-label={`${label} can`}>
      <ellipse cx="50" cy="152" rx="34" ry="5" fill="var(--foreground)" opacity="0.08" />
      <rect x="20" y="14" width="60" height="134" rx="14" fill={c} />
      <rect x="24" y="8" width="52" height="12" rx="6" fill="var(--can-metal)" />
      <rect x="22" y="140" width="56" height="10" rx="5" fill="var(--can-metal)" />
      <rect x="28" y="24" width="7" height="110" rx="3.5" fill="white" opacity="0.35" />
      <rect x="26" y="58" width="48" height="44" rx="10" fill="white" opacity="0.85" />
      <text x="50" y="78" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--foreground)" fontFamily="var(--font-display)">FIZZ</text>
      <text x="50" y="92" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--foreground)" fontFamily="var(--font-display)">BOX</text>
      <circle cx="64" cy="40" r="4" fill="white" opacity="0.6" />
      <circle cx="56" cy="32" r="2.5" fill="white" opacity="0.6" />
      <circle cx="66" cy="118" r="3" fill="white" opacity="0.5" />
    </svg>
  );
}
