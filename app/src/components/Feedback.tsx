import type { ReactNode } from "react";

export interface ToastProps {
  message: string;
  visible?: boolean;
}

export function Toast({ message, visible = false }: ToastProps) {
  return (
    <div className={`toast ${visible ? "show" : ""}`.trim()} role="status">
      {message}
    </div>
  );
}

export interface EmptyStateProps {
  illustration?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ illustration, title, description, action }: EmptyStateProps) {
  return (
    <div className="empty-state">
      {illustration}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}
