import type { ReactNode } from "react";

export interface SectionHeadProps {
  title: string;
  count?: ReactNode;
  action?: ReactNode;
}

export function SectionHead({ title, count, action }: SectionHeadProps) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      {count !== undefined && <span className="count">{count}</span>}
      {action && <span className="link">{action}</span>}
    </div>
  );
}
