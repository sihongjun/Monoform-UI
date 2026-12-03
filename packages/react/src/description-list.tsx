import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "./utils";

export function DescriptionList({
  className,
  ...props
}: HTMLAttributes<HTMLDListElement>) {
  return <dl className={cn("mf-description-list", className)} {...props} />;
}

export interface DescriptionItemProps {
  label: ReactNode;
  children: ReactNode;
  className?: string;
}

export function DescriptionItem({ label, children, className }: DescriptionItemProps) {
  return (
    <div className={cn("mf-description-list__item", className)}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
