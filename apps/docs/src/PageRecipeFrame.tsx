import type { ReactNode } from "react";
import { Surface } from "@monoform-ui/react";

export function PageRecipeFrame({
  eyebrow,
  title,
  description,
  status,
  actions,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  status: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Surface preset="raised" className="demo-recipe-frame">
      <header className="demo-recipe-frame__header">
        <div className="demo-recipe-frame__copy">
          <span>{eyebrow}</span>
          <strong>{title}</strong>
          <p>{description}</p>
        </div>
        <div className="demo-recipe-frame__actions">
          {status}
          {actions}
        </div>
      </header>
      <div className="demo-recipe-frame__body">{children}</div>
    </Surface>
  );
}
