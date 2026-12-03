import {
  createElement,
  forwardRef,
  type AnchorHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type SVGProps,
} from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "./utils";

type SpaceToken = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "8" | "10" | "12";

function spacing(value: number | SpaceToken | undefined) {
  if (value === undefined) return undefined;
  if (typeof value === "number") return `${value * 4}px`;
  return `var(--mf-space-${value})`;
}

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  direction?: "row" | "column";
  gap?: number | SpaceToken;
  align?: CSSProperties["alignItems"];
  justify?: CSSProperties["justifyContent"];
  wrap?: boolean;
}

export const Stack = forwardRef<HTMLDivElement, StackProps>(
  (
    {
      direction = "column",
      gap = 3,
      align,
      justify,
      wrap = false,
      className,
      style,
      ...props
    },
    ref,
  ) => (
    <div
      ref={ref}
      className={cn("mf-stack", className)}
      style={{
        flexDirection: direction,
        gap: spacing(gap),
        alignItems: align,
        justifyContent: justify,
        flexWrap: wrap ? "wrap" : undefined,
        ...style,
      }}
      {...props}
    />
  ),
);
Stack.displayName = "Stack";

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  columns?: number | string;
  gap?: number | SpaceToken;
  align?: CSSProperties["alignItems"];
}

export const Grid = forwardRef<HTMLDivElement, GridProps>(
  ({ columns = 2, gap = 4, align, className, style, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("mf-grid", className)}
      style={{
        gridTemplateColumns:
          typeof columns === "number" ? `repeat(${columns}, minmax(0, 1fr))` : columns,
        gap: spacing(gap),
        alignItems: align,
        ...style,
      }}
      {...props}
    />
  ),
);
Grid.displayName = "Grid";

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg" | "xl";
}

export const Container = forwardRef<HTMLDivElement, ContainerProps>(
  ({ size = "lg", className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("mf-container", `mf-container--${size}`, className)}
      {...props}
    />
  ),
);
Container.displayName = "Container";

export interface ProseProps extends HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md";
  indent?: boolean;
}

export const Prose = forwardRef<HTMLDivElement, ProseProps>(
  ({ size = "md", indent = false, className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "mf-prose",
        `mf-prose--${size}`,
        indent && "mf-prose--indent",
        className,
      )}
      {...props}
    />
  ),
);
Prose.displayName = "Prose";

export type IconSize = "xs" | "sm" | "md" | "lg" | "xl";

const iconSizes: Record<IconSize, number> = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
};

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "ref"> {
  icon: LucideIcon;
  size?: IconSize;
  label?: string;
}

export const Icon = forwardRef<SVGSVGElement, IconProps>(
  (
    {
      icon: IconComponent,
      size = "md",
      label,
      className,
      "aria-hidden": ariaHidden,
      ...props
    },
    ref,
  ) => (
    <IconComponent
      {...props}
      ref={ref}
      className={cn("mf-icon", `mf-icon--${size}`, className)}
      size={iconSizes[size]}
      strokeWidth={1.5}
      role={label ? "img" : props.role}
      aria-label={label}
      aria-hidden={label ? ariaHidden : true}
    />
  ),
);
Icon.displayName = "Icon";

type TextElement = "span" | "p" | "div" | "small" | "strong" | "label";

export interface TextProps extends HTMLAttributes<HTMLElement> {
  as?: TextElement;
  size?: "xs" | "sm" | "md" | "lg";
  tone?: "default" | "muted" | "subtle" | "danger" | "success";
  weight?: "regular" | "medium";
  truncate?: boolean;
}

export const Text = forwardRef<HTMLElement, TextProps>(
  (
    {
      as = "span",
      size = "md",
      tone = "default",
      weight = "regular",
      truncate = false,
      className,
      ...props
    },
    ref,
  ) =>
    createElement(as, {
      ref,
      className: cn(
        "mf-text",
        `mf-text--${size}`,
        `mf-text--${tone}`,
        `mf-text--${weight}`,
        truncate && "mf-text--truncate",
        className,
      ),
      ...props,
    }),
);
Text.displayName = "Text";

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  size?: "sm" | "md" | "lg" | "xl";
}

export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ as = "h2", size = "md", className, ...props }, ref) =>
    createElement(as, {
      ref,
      className: cn("mf-heading", `mf-heading--${size}`, className),
      ...props,
    }),
);
Heading.displayName = "Heading";

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  external?: boolean;
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(
  ({ external, className, children, ...props }, ref) => {
    const rel = external
      ? [
          ...new Set(
            (props.rel ?? "")
              .split(/\s+/)
              .filter(Boolean)
              .filter(
                (token) =>
                  !["opener", "noopener", "noreferrer"].includes(token.toLowerCase()),
              ),
          ),
          "noopener",
          "noreferrer",
        ].join(" ")
      : props.rel;

    return (
      <a
        {...props}
        ref={ref}
        className={cn("mf-link", className)}
        rel={rel}
        target={external ? "_blank" : props.target}
      >
        {children}
      </a>
    );
  },
);
Link.displayName = "Link";

export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
}

export const Separator = forwardRef<HTMLDivElement, SeparatorProps>(
  ({ orientation = "horizontal", className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("mf-separator", `mf-separator--${orientation}`, className)}
      role="separator"
      aria-orientation={orientation}
      {...props}
    />
  ),
);
Separator.displayName = "Separator";

export const VisuallyHidden = forwardRef<
  HTMLSpanElement,
  HTMLAttributes<HTMLSpanElement>
>(({ className, ...props }, ref) => (
  <span ref={ref} className={cn("mf-visually-hidden", className)} {...props} />
));
VisuallyHidden.displayName = "VisuallyHidden";

export interface AspectRatioProps extends HTMLAttributes<HTMLDivElement> {
  ratio?: number;
}

export const AspectRatio = forwardRef<HTMLDivElement, AspectRatioProps>(
  ({ ratio = 16 / 9, className, style, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("mf-aspect-ratio", className)}
      style={{ aspectRatio: String(ratio), ...style }}
      {...props}
    />
  ),
);
AspectRatio.displayName = "AspectRatio";

export function Code({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <code className={cn("mf-code", className)} {...props} />;
}

export function Kbd({ className, children, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <kbd className={cn("mf-kbd", className)} {...props}>
      {children}
    </kbd>
  );
}

export function VisuallyHiddenText({ children }: { children: ReactNode }) {
  return <VisuallyHidden>{children}</VisuallyHidden>;
}
