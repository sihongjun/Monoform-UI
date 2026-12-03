import {
  forwardRef,
  useEffect,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, X } from "lucide-react";
import { useControllableState } from "./hooks";
import { useLocale } from "./locale";
import { CardCornerBorder } from "./rounded-card-border";
import { controlSizeClass, type ControlSize } from "./sizes";
import { cn } from "./utils";

/* eslint-disable react/button-has-type -- This module owns the configurable Button contract. */

const buttonVariants = cva("mf-button", {
  variants: {
    variant: {
      primary: "mf-button--primary",
      secondary: "mf-button--secondary",
      ghost: "mf-button--ghost",
      danger: "mf-button--danger",
    },
    size: {
      sm: "mf-button--sm",
      md: "mf-button--md",
      lg: "mf-button--lg",
    },
  },
  defaultVariants: {
    variant: "secondary",
  },
});

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  loading?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant,
      size,
      loading = false,
      leadingIcon,
      trailingIcon,
      disabled,
      type,
      className,
      children,
      ...props
    },
    ref,
  ) => (
    <button
      ref={ref}
      type={type ?? "button"}
      className={cn(
        buttonVariants({ variant, size }),
        size && controlSizeClass(size),
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <span className="mf-button__spinner" aria-hidden="true" /> : leadingIcon}
      <span className="mf-button__label">{children}</span>
      {!loading ? trailingIcon : null}
    </button>
  ),
);
Button.displayName = "Button";

export interface IconButtonProps extends Omit<ButtonProps, "children"> {
  label: string;
  children: ReactNode;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, children, className, variant = "ghost", size, ...props }, ref) => (
    <Button
      ref={ref}
      aria-label={label}
      className={cn("mf-icon-button", className)}
      variant={variant}
      size={size}
      {...props}
    >
      {children}
    </Button>
  ),
);
IconButton.displayName = "IconButton";

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<
  T extends string,
> extends HTMLAttributes<HTMLDivElement> {
  options: Array<SegmentedOption<T>>;
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  size?: ControlSize;
  disabled?: boolean;
  /**
   * @deprecated Use the native `aria-label` prop instead.
   */
  ariaLabel?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  defaultValue,
  onValueChange,
  size,
  disabled,
  ariaLabel,
  className,
  "aria-label": nativeAriaLabel,
  ...props
}: SegmentedControlProps<T>) {
  const { messages } = useLocale();
  const [currentValue, setCurrentValue] = useControllableState<T>({
    value,
    defaultValue: (defaultValue ?? options[0]?.value) as T,
    onChange: onValueChange,
  });
  return (
    <div
      className={cn("mf-segmented", controlSizeClass(size), className)}
      role="group"
      aria-label={nativeAriaLabel ?? ariaLabel ?? messages.forms.options}
      {...props}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="mf-segmented__item"
          aria-pressed={currentValue === option.value}
          disabled={disabled || option.disabled}
          onClick={() => setCurrentValue(option.value)}
        >
          {currentValue === option.value ? (
            <CardCornerBorder className="mf-segmented__corner-border" />
          ) : null}
          {option.label}
        </button>
      ))}
    </div>
  );
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
  dot?: boolean;
  size?: ControlSize;
}

export function Badge({
  tone = "neutral",
  dot = false,
  size,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn("mf-badge", `mf-badge--${tone}`, controlSizeClass(size), className)}
      {...props}
    >
      {dot ? <span className="mf-badge__dot" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  onRemove?: () => void;
  removeLabel?: string;
  size?: ControlSize;
}

export function Tag({
  onRemove,
  removeLabel,
  size,
  className,
  children,
  ...props
}: TagProps) {
  const { messages } = useLocale();
  return (
    <span className={cn("mf-tag", controlSizeClass(size), className)} {...props}>
      <span className="mf-tag__label">{children}</span>
      {onRemove ? (
        <button
          type="button"
          className="mf-tag__remove"
          aria-label={
            removeLabel ??
            (typeof children === "string"
              ? messages.forms.removeTag(children)
              : messages.common.clear)
          }
          onClick={onRemove}
        >
          <X size={11} aria-hidden="true" />
        </button>
      ) : null}
    </span>
  );
}

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  src?: string;
  alt?: string;
  fallback: string;
  size?: "sm" | "md" | "lg";
  status?: "online" | "busy" | "offline";
}

export function Avatar({
  src,
  alt = "",
  fallback,
  size = "md",
  status,
  className,
  ...props
}: AvatarProps) {
  const { messages } = useLocale();
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => setImageFailed(false), [src]);
  const statusLabel = status ? messages.common.status[status] : undefined;
  return (
    <span className={cn("mf-avatar", `mf-avatar--${size}`, className)} {...props}>
      {src && !imageFailed ? (
        <img
          className="mf-avatar__image"
          src={src}
          alt={alt}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{fallback}</span>
      )}
      {status ? (
        <span
          className={cn("mf-avatar__status", `mf-avatar__status--${status}`)}
          role="img"
          aria-label={statusLabel ? messages.common.statusLabel(statusLabel) : undefined}
        />
      ) : null}
    </span>
  );
}

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  max?: number;
  children: ReactNode;
}

export function AvatarGroup({
  max = 3,
  children,
  className,
  ...props
}: AvatarGroupProps) {
  const items = Array.isArray(children) ? children : [children];
  const visible = items.slice(0, max);
  const overflow = Math.max(0, items.length - max);
  return (
    <div className={cn("mf-avatar-group", className)} {...props}>
      {visible}
      {overflow > 0 ? (
        <span className="mf-avatar mf-avatar--md mf-avatar--more">+{overflow}</span>
      ) : null}
    </div>
  );
}

export const Card = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn("mf-card", className)} {...props}>
      <CardCornerBorder />
      {children}
    </div>
  ),
);
Card.displayName = "Card";

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mf-card__header", className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  const { children, ...rest } = props;
  return (
    <h3 className={cn("mf-card__title", className)} {...rest}>
      {children}
    </h3>
  );
}

export function CardDescription({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("mf-card__description", className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mf-card__content", className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mf-card__footer", className)} {...props} />;
}

export interface StatusDotProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: "online" | "busy" | "offline" | "neutral" | "danger";
  pulse?: boolean;
}

export function StatusDot({
  tone = "neutral",
  pulse = false,
  className,
  ...props
}: StatusDotProps) {
  return (
    <span
      className={cn(
        "mf-status-dot",
        `mf-status-dot--${tone}`,
        pulse && "mf-status-dot--pulse",
        className,
      )}
      {...props}
    />
  );
}

export interface CheckListProps {
  items: Array<{ label: string; complete?: boolean }>;
}

export function CheckList({ items }: CheckListProps) {
  return (
    <ul className="mf-check-list">
      {items.map((item) => (
        <li key={item.label} className="mf-check-list__item">
          <span className={cn("mf-check-list__mark", item.complete && "is-complete")}>
            {item.complete ? <Check size={11} aria-hidden="true" /> : null}
          </span>
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  );
}
