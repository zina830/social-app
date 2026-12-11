import type { ReactNode } from "react";
import { Button } from "./Button";
import { ArrowRight, Edit, Sparkle } from "./Icons";

export interface ChatBubbleProps {
  from: "ai" | "user";
  children: ReactNode;
}

export function ChatBubble({ from, children }: ChatBubbleProps) {
  return (
    <div className={`msg ${from}`}>
      {from === "ai" && (
        <span className="ai-avatar">
          <Sparkle />
        </span>
      )}
      <div className="bubble">{children}</div>
    </div>
  );
}

export interface SummaryRow {
  label: string;
  value: string;
}

export interface SummaryCardProps {
  title?: string;
  rows: SummaryRow[];
  confirmLabel?: string;
  onConfirm?: () => void;
}

export function SummaryCard({
  title = "我理解的周末",
  rows,
  confirmLabel = "开始匹配",
  onConfirm,
}: SummaryCardProps) {
  return (
    <section className="summary-card">
      <div className="summary-head">
        <h3>{title}</h3>
        <span className="ai-tag">AI 解析</span>
      </div>

      {rows.map((row) => (
        <div className="summary-row" key={row.label}>
          <span className="label">{row.label}</span>
          <span className="value">{row.value}</span>
          <span className="edit">
            <Edit />
          </span>
        </div>
      ))}

      <Button variant="summary" type="button" onClick={onConfirm}>
        {confirmLabel}
        <ArrowRight />
      </Button>
    </section>
  );
}
