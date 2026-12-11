import type { CSSProperties } from "react";

function clamp(value: number) {
  return Math.max(0, Math.min(100, value));
}

export interface ProgressBarProps {
  value: number;
  className?: string;
}

export function ProgressBar({ value, className = "" }: ProgressBarProps) {
  return (
    <span className={`mini-progress ${className}`.trim()}>
      <i style={{ width: `${clamp(value)}%` }} />
    </span>
  );
}

export interface MatchRingProps {
  value: number;
  className?: string;
}

export function MatchRing({ value, className = "" }: MatchRingProps) {
  const score = clamp(value);
  return (
    <div
      className={`match-ring ${className}`.trim()}
      style={{ "--match": score } as CSSProperties}
      aria-label={`匹配度 ${score}%`}
    >
      <span>{score}%</span>
    </div>
  );
}
