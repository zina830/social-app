import { Avatar, AvatarStack, type AvatarPerson } from "./Avatar";
import { Button } from "./Button";
import { ArrowRight, ArrowUpRight } from "./Icons";
import { Illustration, type IllustrationName } from "./Illustration";
import { MatchRing } from "./Progress";
import { Badge } from "./Tag";

export interface PrimaryMatchCardProps {
  title: string;
  meta: string;
  score: number;
  reasons: string[];
  avatars: AvatarPerson[];
  illustration: IllustrationName;
  onView?: () => void;
}

export function PrimaryMatchCard({
  title,
  meta,
  score,
  reasons,
  avatars,
  illustration,
  onView,
}: PrimaryMatchCardProps) {
  return (
    <section className="primary-card">
      <div className="primary-top">
        <Badge>主推荐</Badge>
        <MatchRing value={score} />
      </div>

      <div className="primary-title-row">
        <Illustration name={illustration} size={48} className="primary-thumb" />
        <div>
          <h2>{title}</h2>
          <p className="meta">{meta}</p>
        </div>
      </div>

      <div className="reason-chips">
        {reasons.map((reason) => (
          <span key={reason}>{reason}</span>
        ))}
      </div>

      <div className="primary-foot">
        <AvatarStack>
          {avatars.map((person) => (
            <Avatar key={person.label} color={person.color} size="sm">
              {person.label}
            </Avatar>
          ))}
        </AvatarStack>
        <Button variant="cta" type="button" onClick={onView}>
          查看草案
          <ArrowRight />
        </Button>
      </div>
    </section>
  );
}

export type AlternativeTone = "lavender" | "white" | "lime";

export interface AlternativeMatchCardProps {
  title: string;
  score: number;
  meta: string;
  reason: string;
  illustration: IllustrationName;
  tone?: AlternativeTone;
  onClick?: () => void;
}

export function AlternativeMatchCard({
  title,
  score,
  meta,
  reason,
  illustration,
  tone = "lavender",
  onClick,
}: AlternativeMatchCardProps) {
  return (
    <a
      className={`alt-card alt-card--${tone}`}
      href="#"
      onClick={(event) => {
        event.preventDefault();
        onClick?.();
      }}
    >
      <Illustration name={illustration} size={48} className="alt-thumb" />
      <div className="alt-main">
        <div className="alt-top">
          <h3>{title}</h3>
          <span className="alt-score">{score}%</span>
        </div>
        <div className="alt-meta">{meta}</div>
        <div className="alt-reason">{reason}</div>
      </div>
      <span className="go">
        <ArrowUpRight />
      </span>
    </a>
  );
}
