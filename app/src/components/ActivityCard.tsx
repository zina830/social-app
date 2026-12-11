import { Avatar, AvatarStack, type AvatarPerson } from "./Avatar";
import { ArrowUpRight } from "./Icons";
import { Illustration, type IllustrationName } from "./Illustration";
import { ProgressBar } from "./Progress";
import { Tag } from "./Tag";

export type ActivityVariant = "lime" | "lavender" | "white" | "dark";

export interface ActivityCardProps {
  title: string;
  time: string;
  distance: string;
  tag: string;
  illustration: IllustrationName;
  variant?: ActivityVariant;
  avatars: AvatarPerson[];
  spots: string;
  progress: number;
  onClick?: () => void;
}

export function ActivityCard({
  title,
  time,
  distance,
  tag,
  illustration,
  variant = "lime",
  avatars,
  spots,
  progress,
  onClick,
}: ActivityCardProps) {
  return (
    <a
      className={`activity-card card--${variant}`}
      href="#"
      onClick={(event) => {
        event.preventDefault();
        onClick?.();
      }}
    >
      <Illustration name={illustration} size={80} className="activity-thumb" />

      <div className="activity-body">
        <div className="activity-top">
          <h3>{title}</h3>
          <span className="arrow">
            <ArrowUpRight />
          </span>
        </div>

        <div className="activity-meta">
          <span>{time}</span>
          <span className="dot" />
          <span>{distance}</span>
          <Tag>{tag}</Tag>
        </div>

        <div className="activity-foot">
          <AvatarStack>
            {avatars.map((person) => (
              <Avatar key={person.label} color={person.color} size="sm">
                {person.label}
              </Avatar>
            ))}
          </AvatarStack>
          <span className="spots">{spots}</span>
          <ProgressBar value={progress} />
        </div>
      </div>
    </a>
  );
}
