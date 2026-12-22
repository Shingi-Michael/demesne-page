/** The d. mark with its ringed planet, from demesne-cli/docs/assets/wordmark-dark.svg. */
export default function Logo({ size = 28, dark = false }: { size?: number; dark?: boolean }) {
  return (
    <svg width={size * 1.3} height={size} viewBox="20 19 78 60" aria-hidden>
      <circle cx="43" cy="59" r="15" fill="none" stroke="currentColor" strokeWidth="9" />
      <path d="M58 24V74" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
      <g transform="translate(80 66.5) rotate(-20)">
        <circle r="7.2" fill={dark ? "#ffc21a" : "#2340e8"} />
        <path d="M-14 0A14 4.4 0 0 0 14 0" fill="none" stroke={dark ? "#ffc21a" : "#2340e8"} strokeWidth="2.7" strokeLinecap="round" />
      </g>
    </svg>
  );
}
