import type { ButtonHTMLAttributes, ReactNode } from "react";

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  tone?: "lime" | "lavender";
  children: ReactNode;
}

export function Chip({
  active = false,
  tone = "lime",
  className = "",
  children,
  ...rest
}: ChipProps) {
  const classes = [
    "chip",
    active ? "active" : "",
    tone === "lavender" ? "lavender" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type="button" className={classes} {...rest}>
      {children}
    </button>
  );
}
