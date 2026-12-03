import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "./utils";

export interface TimelineItem {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  timestamp?: ReactNode;
  actor?: ReactNode;
  icon?: ReactNode;
  status?: "default" | "success" | "warning" | "danger";
  children?: ReactNode;
}

export interface TimelineProps extends HTMLAttributes<HTMLOListElement> {
  items: TimelineItem[];
}

export function Timeline({ items, className, ...props }: TimelineProps) {
  return (
    <ol className={cn("mf-timeline", className)} {...props}>
      {items.map((item) => (
        <li key={item.id} data-status={item.status ?? "default"}>
          <span className="mf-timeline__marker" aria-hidden="true">
            {item.icon}
          </span>
          <div className="mf-timeline__content">
            <div className="mf-timeline__header">
              <strong>{item.title}</strong>
              {item.timestamp ? <time>{item.timestamp}</time> : null}
            </div>
            {item.description ? <p>{item.description}</p> : null}
            {item.children}
            {item.actor ? <small>{item.actor}</small> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
