// Original inline SVG illustrations. Inline SVG keeps them crisp at any size,
// themeable with CSS variables, and free of image-optimisation concerns in a static export.

/** A road that opens into three clear lanes, each ending at a signpost — "options ahead". */
export function RoadIllustration({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 480 400" role="img" aria-labelledby="road-title">
      <title id="road-title">Illustration of a car on a road that opens into three clear lanes</title>
      <rect x="0" y="0" width="480" height="400" rx="32" fill="#E4F3EF" />
      <circle cx="378" cy="88" r="40" fill="#FFD58A" />
      <path d="M0 250 C 90 210, 170 230, 250 205 S 400 170, 480 185 L480 400 L0 400 Z" fill="#CBE7E0" />
      {/* Road */}
      <path d="M150 400 C 190 320, 220 280, 232 200 L 248 200 C 260 280, 300 320, 340 400 Z" fill="#14213D" />
      <path d="M240 392 L240 372 M240 350 L240 330 M240 310 L240 294 M240 276 L240 264 M240 248 L240 240" stroke="#FBF8F3" strokeWidth="4" strokeLinecap="round" />
      {/* Lanes fanning out */}
      <path d="M232 200 C 220 160, 170 140, 110 128" stroke="#14213D" strokeWidth="18" fill="none" strokeLinecap="round" />
      <path d="M240 200 L240 118" stroke="#14213D" strokeWidth="18" fill="none" strokeLinecap="round" />
      <path d="M248 200 C 260 160, 310 140, 370 128" stroke="#14213D" strokeWidth="18" fill="none" strokeLinecap="round" />
      {/* Signposts */}
      <g>
        <rect x="70" y="96" width="62" height="26" rx="8" fill="#FBF8F3" stroke="#0F7B7D" strokeWidth="3" />
        <path d="M84 109h34" stroke="#0F7B7D" strokeWidth="4" strokeLinecap="round" />
      </g>
      <g>
        <rect x="209" y="78" width="62" height="26" rx="8" fill="#0F7B7D" />
        <path d="M223 91h34" stroke="#FBF8F3" strokeWidth="4" strokeLinecap="round" />
      </g>
      <g>
        <rect x="348" y="96" width="62" height="26" rx="8" fill="#FBF8F3" stroke="#0F7B7D" strokeWidth="3" />
        <path d="M362 109h34" stroke="#0F7B7D" strokeWidth="4" strokeLinecap="round" />
      </g>
      {/* Car */}
      <g transform="translate(205 300)">
        <rect x="0" y="18" width="70" height="34" rx="12" fill="#2BB3A3" />
        <path d="M12 20 L22 4 H48 L58 20 Z" fill="#2BB3A3" />
        <path d="M20 19 L27 8 H43 L50 19 Z" fill="#E4F3EF" />
        <circle cx="16" cy="52" r="8" fill="#0B1428" />
        <circle cx="54" cy="52" r="8" fill="#0B1428" />
        <rect x="4" y="30" width="10" height="6" rx="3" fill="#FFD58A" />
        <rect x="56" y="30" width="10" height="6" rx="3" fill="#FFD58A" />
      </g>
    </svg>
  );
}

/** Dials and sliders — the "factors" that move a rate. */
export function FactorsIllustration({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 720 320" role="img" aria-labelledby="factors-title">
      <title id="factors-title">Illustration of sliders and a gauge representing the factors behind a car insurance rate</title>
      <rect width="720" height="320" rx="28" fill="#E4F3EF" />
      <g transform="translate(60 70)">
        {[
          { y: 0, x: 210, label: "Driving record" },
          { y: 62, x: 120, label: "Vehicle" },
          { y: 124, x: 260, label: "Location" },
          { y: 186, x: 170, label: "Coverage choices" },
        ].map((s) => (
          <g key={s.label} transform={`translate(0 ${s.y})`}>
            <text x="0" y="-8" fontSize="15" fontWeight="600" fill="#14213D" fontFamily="inherit">
              {s.label}
            </text>
            <rect x="0" y="4" width="320" height="10" rx="5" fill="#CBE7E0" />
            <rect x="0" y="4" width={s.x} height="10" rx="5" fill="#0F7B7D" />
            <circle cx={s.x} cy="9" r="13" fill="#FBF8F3" stroke="#0F7B7D" strokeWidth="4" />
          </g>
        ))}
      </g>
      <g transform="translate(540 170)">
        <path d="M-110 0 A110 110 0 0 1 110 0" fill="none" stroke="#CBE7E0" strokeWidth="22" strokeLinecap="round" />
        <path d="M-110 0 A110 110 0 0 1 40 -102" fill="none" stroke="#2BB3A3" strokeWidth="22" strokeLinecap="round" />
        <path d="M0 0 L52 -60" stroke="#14213D" strokeWidth="8" strokeLinecap="round" />
        <circle r="14" fill="#14213D" />
        <text x="0" y="50" textAnchor="middle" fontSize="16" fontWeight="700" fill="#14213D" fontFamily="inherit">
          Your rate
        </text>
      </g>
    </svg>
  );
}

const iconProps = { width: 28, height: 28, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

export const Icons = {
  details: () => (
    <svg {...iconProps}>
      <rect x="4" y="3" width="16" height="18" rx="3" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </svg>
  ),
  explore: () => (
    <svg {...iconProps}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  ),
  choose: () => (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 3 3 5-6" />
    </svg>
  ),
  check: () => (
    <svg {...iconProps} width={20} height={20}>
      <path d="m5 12 5 5 9-10" />
    </svg>
  ),
  cross: () => (
    <svg {...iconProps} width={20} height={20}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  ),
  arrow: () => (
    <svg {...iconProps} width={20} height={20}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  ),
  shield: () => (
    <svg {...iconProps}>
      <path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z" />
    </svg>
  ),
  clock: () => (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  ),
  refresh: () => (
    <svg {...iconProps}>
      <path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" />
    </svg>
  ),
  scale: () => (
    <svg {...iconProps}>
      <path d="M12 3v18M5 21h14M6 7h12M6 7l-3 7h6l-3-7ZM18 7l-3 7h6l-3-7Z" />
    </svg>
  ),
  lock: () => (
    <svg {...iconProps} width={18} height={18}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  ),
};
