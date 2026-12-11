import type { CSSProperties } from "react";

export type IllustrationName = "jiuxi" | "sunset" | "tea" | "pagoda" | "map";
export type IllustrationSize = 48 | 56 | 64 | 72 | 80 | 96 | 120;

const ART: Record<IllustrationName, string> = {
  jiuxi: `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="100" height="100" fill="#ECEEFB"/>
      <circle cx="76" cy="24" r="12" fill="#C8F05A"/>
      <path d="M0 60 Q22 38 44 56 T100 46 V100 H0Z" fill="#B3A6E3"/>
      <path d="M0 76 Q28 58 52 72 T100 62 V100 H0Z" fill="#7C6BC6"/>
      <path d="M6 100 C24 82 30 78 40 74 C52 69 58 60 70 58 C82 56 90 62 100 58" stroke="#D9DCF7" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M6 100 C24 82 30 78 40 74 C52 69 58 60 70 58 C82 56 90 62 100 58" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g fill="#4B2CB0">
        <path d="M18 66 l6-14 6 14z"/>
        <rect x="23" y="66" width="2" height="6" rx="1"/>
        <path d="M82 50 l5-12 5 12z"/>
        <rect x="86" y="50" width="2" height="5" rx="1"/>
      </g>
    </svg>`,
  sunset: `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="100" height="100" fill="#ECEEFB"/>
      <circle cx="68" cy="32" r="18" fill="#C8F05A"/>
      <path d="M0 60 Q20 46 40 58 T100 50 V100 H0Z" fill="#7C6BC6"/>
      <path d="M0 72 Q26 60 50 70 T100 64 V100 H0Z" fill="#4B2CB0"/>
      <g fill="#35177F">
        <rect x="8" y="72" width="10" height="28"/>
        <rect x="22" y="64" width="8" height="36"/>
        <rect x="34" y="76" width="12" height="24"/>
        <rect x="50" y="68" width="8" height="32"/>
        <rect x="62" y="74" width="10" height="26"/>
        <rect x="76" y="66" width="9" height="34"/>
        <rect x="88" y="78" width="7" height="22"/>
      </g>
      <g stroke="#4B2CB0" stroke-width="2" fill="none" stroke-linecap="round">
        <path d="M24 30 q4-4 8 0"/>
        <path d="M38 22 q4-4 8 0"/>
      </g>
    </svg>`,
  tea: `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="100" height="100" fill="#ECEEFB"/>
      <circle cx="22" cy="22" r="10" fill="#C8F05A"/>
      <path d="M0 42 Q30 30 60 40 T100 34 V100 H0Z" fill="#C8F05A"/>
      <path d="M0 56 Q28 44 58 54 T100 48 V100 H0Z" fill="#C9BFF0"/>
      <path d="M0 70 Q32 58 62 68 T100 62 V100 H0Z" fill="#7C6BC6"/>
      <path d="M0 84 Q30 74 60 82 T100 78 V100 H0Z" fill="#4B2CB0"/>
      <g stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8">
        <path d="M4 48 Q30 38 56 46"/>
        <path d="M4 62 Q30 52 58 60"/>
        <path d="M4 76 Q30 66 60 74"/>
      </g>
      <g fill="#4B2CB0">
        <rect x="70" y="44" width="12" height="9" rx="2"/>
        <path d="M68 44 l8-7 8 7z"/>
      </g>
    </svg>`,
  pagoda: `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="100" height="100" fill="#ECEEFB"/>
      <circle cx="76" cy="24" r="11" fill="#C8F05A"/>
      <path d="M0 62 Q24 44 48 58 T100 48 V100 H0Z" fill="#C9BFF0"/>
      <path d="M0 78 Q26 64 52 74 T100 68 V100 H0Z" fill="#7C6BC6"/>
      <g fill="#35177F">
        <rect x="35" y="44" width="18" height="26" rx="2"/>
        <path d="M31 44 h26 l-4-6 H35z"/>
        <path d="M33 38 h22 l-4-6 H37z"/>
        <path d="M36 32 h16 l-3-5 H39z"/>
        <rect x="42" y="70" width="4" height="9"/>
      </g>
      <g fill="#4B2CB0">
        <rect x="10" y="78" width="8" height="22"/>
        <rect x="22" y="72" width="7" height="28"/>
        <rect x="72" y="76" width="9" height="24"/>
        <rect x="84" y="70" width="7" height="30"/>
      </g>
    </svg>`,
  map: `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="100" height="100" fill="#ECEEFB"/>
      <path d="M0 28 Q20 16 40 28 T80 26 T100 32" stroke="#D9DCF7" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="M0 64 Q30 54 50 66 T100 60" stroke="#FFFFFF" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M8 100 C20 72 38 60 58 64 C78 68 86 44 100 40" stroke="#B3A6E3" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="58" cy="52" r="18" fill="#C8F05A"/>
      <circle cx="58" cy="52" r="6" fill="#4B2CB0"/>
      <path d="M58 70 v16" stroke="#4B2CB0" stroke-width="4" stroke-linecap="round"/>
      <rect x="12" y="12" width="24" height="8" rx="4" fill="#D9DCF7"/>
      <rect x="66" y="80" width="22" height="8" rx="4" fill="#D9DCF7"/>
    </svg>`,
};

export interface IllustrationProps {
  name: IllustrationName;
  size?: IllustrationSize;
  rounded?: "md" | "lg";
  className?: string;
  alt?: string;
}

export function Illustration({
  name,
  size = 48,
  rounded = "md",
  className = "",
  alt,
}: IllustrationProps) {
  const style: CSSProperties = {
    width: size,
    height: size,
    minWidth: size,
    borderRadius: rounded === "lg" ? "var(--radius-lg)" : "var(--radius-md)",
  };

  const classes = [
    "ds-illustration",
    rounded === "lg" ? "ds-illustration--lg" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span
      className={classes}
      style={style}
      role={alt ? "img" : undefined}
      aria-label={alt}
      aria-hidden={alt ? undefined : true}
      dangerouslySetInnerHTML={{ __html: ART[name] }}
    />
  );
}
