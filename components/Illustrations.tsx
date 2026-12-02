// Icon set (stroke icons that inherit currentColor). Photography replaced the earlier illustrations.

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
