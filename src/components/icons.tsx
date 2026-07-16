type IconProps = { size?: number; className?: string };

const stroke = {
  fill: "none" as const,
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function IconSun({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="4" {...stroke} />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" {...stroke} />
    </svg>
  );
}

export function IconMoon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M21 14.5A8.5 8.5 0 1 1 9.5 3 7 7 0 0 0 21 14.5z" {...stroke} />
    </svg>
  );
}

export function IconSearch({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <circle cx="11" cy="11" r="7" {...stroke} />
      <path d="M20 20l-3.5-3.5" {...stroke} />
    </svg>
  );
}

export function IconStar({ size = 18, filled = false }: IconProps & { filled?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path
        d="M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 15.9 7.2 17.9l.9-5.4L4.2 8.7l5.4-.8L12 3z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconMenu({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M4 7h16M4 12h16M4 17h16" {...stroke} />
    </svg>
  );
}

export function IconClock({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="8" {...stroke} />
      <path d="M12 8v4.5L15 15" {...stroke} />
    </svg>
  );
}

export function IconCopy({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect x="8" y="8" width="11" height="11" rx="2" {...stroke} />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" {...stroke} />
    </svg>
  );
}

export function IconCheck({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M5 12.5l4.5 4.5L19 7" {...stroke} />
    </svg>
  );
}

export function IconSpark({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.2 6.2l2.8 2.8M15 15l2.8 2.8M17.8 6.2 15 9M9 15l-2.8 2.8" {...stroke} />
    </svg>
  );
}

export function IconLayers({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M12 3l9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5" {...stroke} />
    </svg>
  );
}

export function IconKeyboard({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect x="3" y="6" width="18" height="12" rx="2" {...stroke} />
      <path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10" {...stroke} />
    </svg>
  );
}

export function IconNetwork({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="5" r="2.2" {...stroke} />
      <circle cx="5" cy="19" r="2.2" {...stroke} />
      <circle cx="19" cy="19" r="2.2" {...stroke} />
      <path d="M12 7.2v3.3M12 10.5 5.8 17M12 10.5l6.2 6.5" {...stroke} />
    </svg>
  );
}

export function IconLock({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect x="5" y="11" width="14" height="10" rx="2" {...stroke} />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" {...stroke} />
    </svg>
  );
}

export function IconFile({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9l-5-6z" {...stroke} />
      <path d="M14 3v6h6" {...stroke} />
    </svg>
  );
}

export function IconPalette({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M12 3a9 9 0 1 0 0 18h1.2a2.4 2.4 0 0 0 0-4.8H12a3 3 0 0 1 0-6h.5" {...stroke} />
      <circle cx="7.5" cy="10" r="1" fill="currentColor" />
      <circle cx="10" cy="7.2" r="1" fill="currentColor" />
      <circle cx="14.2" cy="7.2" r="1" fill="currentColor" />
      <circle cx="16.5" cy="10" r="1" fill="currentColor" />
    </svg>
  );
}

export function IconMonitor({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect x="3" y="4" width="18" height="12" rx="2" {...stroke} />
      <path d="M8 20h8M12 16v4" {...stroke} />
    </svg>
  );
}

export function IconZap({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M13 2 4 14h7l-1 8 10-13h-7l1-7z" {...stroke} />
    </svg>
  );
}

export function IconChisel({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      {/* A small tool/dependency graph - related to branching, but unique. */}
      <path
        d="M4.5 17.5 9 11l5 3 5-7.5M14 14l5 4.5"
        {...stroke}
        strokeWidth="1.65"
      />
      <circle cx="4.5" cy="17.5" r="1.7" fill="var(--bg-panel)" stroke="currentColor" strokeWidth="1.55" />
      <circle cx="9" cy="11" r="1.7" fill="var(--bg-panel)" stroke="currentColor" strokeWidth="1.55" />
      <path d="m14 11.8 2.2 2.2-2.2 2.2-2.2-2.2Z" fill="var(--bg-panel)" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round" />
      <circle cx="19" cy="6.5" r="1.7" fill="var(--bg-panel)" stroke="currentColor" strokeWidth="1.55" />
      <circle cx="19" cy="18.5" r="1.7" fill="var(--bg-panel)" stroke="currentColor" strokeWidth="1.55" />
    </svg>
  );
}

export function IconClear({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M6 6l12 12M18 6 6 18" {...stroke} />
    </svg>
  );
}

export function IconSave({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M5 4h11l3 3v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" {...stroke} />
      <path d="M8 4v6h8V4M8 20v-7h8v7" {...stroke} />
    </svg>
  );
}

export function IconHelp({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path
        d="M9.75 9.5a2.75 2.75 0 1 1 4.35 2.25c-.95.95-1.6 1.45-1.6 2.75"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.35"
        strokeLinecap="round"
      />
      <circle cx="12" cy="17.25" r="1.25" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function categoryIcon(category: string, size = 14) {
  switch (category) {
    case "API & Network":
      return <IconNetwork size={size} />;
    case "Encode & Crypto":
      return <IconLock size={size} />;
    case "Text & Data":
      return <IconFile size={size} />;
    case "Time & Git":
      return <IconClock size={size} />;
    case "Design":
      return <IconPalette size={size} />;
    case "PC & Display":
      return <IconMonitor size={size} />;
    case "Wild Cards":
      return <IconZap size={size} />;
    default:
      return <IconSpark size={size} />;
  }
}
