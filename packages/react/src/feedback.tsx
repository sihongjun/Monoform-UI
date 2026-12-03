import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from "lucide-react";
import { useLocale } from "./locale";
import { controlSizeClass, type ControlSize } from "./sizes";
import { cn } from "./utils";

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: "sm" | "md" | "lg";
  label?: string;
}

export function Spinner({ size = "md", label, className, ...props }: SpinnerProps) {
  const { messages } = useLocale();
  return (
    <span
      className={cn("mf-spinner", `mf-spinner--${size}`, className)}
      role="status"
      aria-label={label ?? messages.common.loading}
      {...props}
    />
  );
}

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  width?: string | number;
  height?: string | number;
  circle?: boolean;
}

export function Skeleton({
  width,
  height,
  circle = false,
  className,
  style,
  ...props
}: SkeletonProps) {
  return (
    <div
      className={cn("mf-skeleton", circle && "mf-skeleton--circle", className)}
      style={{ width, height, ...style }}
      aria-hidden="true"
      {...props}
    />
  );
}

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  title?: ReactNode;
  icon?: ReactNode;
}

const alertIcons = {
  neutral: Info,
  info: Info,
  success: CheckCircle2,
  warning: TriangleAlert,
  danger: AlertCircle,
};

export function Alert({
  tone = "neutral",
  title,
  icon,
  className,
  children,
  ...props
}: AlertProps) {
  const Icon = alertIcons[tone];
  return (
    <div
      className={cn("mf-alert", `mf-alert--${tone}`, className)}
      role={tone === "danger" ? "alert" : "status"}
      {...props}
    >
      <span className="mf-alert__icon">
        {icon ?? <Icon size={16} aria-hidden="true" />}
      </span>
      <div className="mf-alert__content">
        {title ? <strong className="mf-alert__title">{title}</strong> : null}
        {children ? <div className="mf-alert__description">{children}</div> : null}
      </div>
    </div>
  );
}

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div className={cn("mf-empty-state", className)} {...props}>
      {icon ? <div className="mf-empty-state__icon">{icon}</div> : null}
      <h3 className="mf-empty-state__title">{title}</h3>
      {description ? <p className="mf-empty-state__description">{description}</p> : null}
      {action ? <div className="mf-empty-state__action">{action}</div> : null}
    </div>
  );
}

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  label?: string;
}

export function Progress({
  value,
  max = 100,
  label,
  className,
  ...props
}: ProgressProps) {
  const { messages } = useLocale();
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const safeValue = Number.isFinite(value) ? Math.max(0, Math.min(safeMax, value)) : 0;
  const percentage = (safeValue / safeMax) * 100;
  return (
    <div
      className={cn("mf-progress", className)}
      role="progressbar"
      aria-label={label ?? messages.common.progress}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={safeValue}
      {...props}
    >
      <div className="mf-progress__bar" style={{ width: `${percentage}%` }} />
    </div>
  );
}

export const Tabs = TabsPrimitive.Root;

export interface TabsListProps extends React.ComponentPropsWithoutRef<
  typeof TabsPrimitive.List
> {
  size?: ControlSize;
}

export const TabsList = forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  TabsListProps
>(({ className, size, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn("mf-tabs__list", controlSizeClass(size), className)}
    {...props}
  />
));
TabsList.displayName = "TabsList";

export const TabsTrigger = forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn("mf-tabs__trigger", className)}
    {...props}
  />
));
TabsTrigger.displayName = "TabsTrigger";

export const TabsContent = forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn("mf-tabs__content", className)}
    {...props}
  />
));
TabsContent.displayName = "TabsContent";
