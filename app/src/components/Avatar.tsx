import type { CSSProperties, ReactNode } from "react";

export type AvatarSize = "sm" | "md" | "lg" | "xl";

export interface AvatarPerson {
  label: string;
  color: string;
}

const SIZE_CLASS: Record<AvatarSize, string> = {
  sm: "avatar--sm",
  md: "avatar--md",
  lg: "avatar--lg",
  xl: "avatar--xl",
};

export interface AvatarProps {
  children: ReactNode;
  color?: string;
  size?: AvatarSize;
  className?: string;
}

export function Avatar({
  children,
  color,
  size = "md",
  className = "",
}: AvatarProps) {
  const style = color ? ({ "--av": color } as CSSProperties) : undefined;

  return (
    <span className={`avatar ${SIZE_CLASS[size]} ${className}`.trim()} style={style}>
      {children}
    </span>
  );
}

export interface AvatarStackProps {
  children: ReactNode;
  className?: string;
}

export function AvatarStack({ children, className = "" }: AvatarStackProps) {
  return <div className={`avatars ${className}`.trim()}>{children}</div>;
}
