import { Calendar, Home, Message, Plus, User } from "./Icons";

export type NavKey = "home" | "activities" | "messages" | "profile";

export interface BottomNavProps {
  active?: NavKey;
  onCreate?: () => void;
}

export function BottomNav({ active = "home", onCreate }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="主导航">
      <button
        type="button"
        className={`nav-item ${active === "home" ? "active" : ""}`.trim()}
        aria-label="本周末"
      >
        <Home />
      </button>

      <button
        type="button"
        className={`nav-item ${active === "activities" ? "active" : ""}`.trim()}
        aria-label="活动"
      >
        <Calendar />
      </button>

      <button type="button" className="nav-fab" aria-label="组局" onClick={onCreate}>
        <Plus />
      </button>

      <button
        type="button"
        className={`nav-item ${active === "messages" ? "active" : ""}`.trim()}
        aria-label="消息"
      >
        <Message />
      </button>

      <button
        type="button"
        className={`nav-item ${active === "profile" ? "active" : ""}`.trim()}
        aria-label="我的"
      >
        <User />
      </button>
    </nav>
  );
}
