import {
  Fragment,
  forwardRef,
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
} from "react";
import { Check, ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { useLocale } from "./locale";
import { controlSizeClass, type ControlSize } from "./sizes";
import { cn } from "./utils";

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  label?: string;
}

export function Breadcrumb({ label, className, ...props }: BreadcrumbProps) {
  const { messages } = useLocale();
  return (
    <nav
      aria-label={label ?? messages.navigation.breadcrumb}
      className={cn("mf-breadcrumb", className)}
      {...props}
    />
  );
}

export function BreadcrumbList({
  className,
  ...props
}: HTMLAttributes<HTMLOListElement>) {
  return <ol className={cn("mf-breadcrumb__list", className)} {...props} />;
}

export function BreadcrumbItem({ className, ...props }: HTMLAttributes<HTMLLIElement>) {
  return <li className={cn("mf-breadcrumb__item", className)} {...props} />;
}

export const BreadcrumbLink = forwardRef<
  HTMLAnchorElement,
  AnchorHTMLAttributes<HTMLAnchorElement>
>(({ className, children, ...props }, ref) => (
  <a ref={ref} className={cn("mf-breadcrumb__link", className)} {...props}>
    {children}
  </a>
));
BreadcrumbLink.displayName = "BreadcrumbLink";

export function BreadcrumbPage({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn("mf-breadcrumb__page", className)}
      aria-current="page"
      {...props}
    />
  );
}

export function BreadcrumbSeparator({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn("mf-breadcrumb__separator", className)}
      aria-hidden="true"
      {...props}
    >
      {children ?? <ChevronRight size={12} />}
    </span>
  );
}

export interface PageBreadcrumbItem {
  id?: string;
  label: ReactNode;
  href?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

export interface PageBreadcrumbBack {
  label?: ReactNode;
  href: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

export interface PageBreadcrumbProps extends HTMLAttributes<HTMLElement> {
  items: PageBreadcrumbItem[];
  back?: PageBreadcrumbBack;
  label?: string;
}

export function PageBreadcrumb({
  items,
  back,
  label,
  className,
  ...props
}: PageBreadcrumbProps) {
  const { messages } = useLocale();
  if (!items.length) return null;

  return (
    <Breadcrumb
      label={label ?? messages.navigation.breadcrumb}
      className={cn("mf-page-breadcrumb", className)}
      {...props}
    >
      {back ? (
        <>
          <BreadcrumbLink
            href={back.href}
            onClick={back.onClick}
            className="mf-page-breadcrumb__back"
          >
            <ChevronLeft size={12} aria-hidden="true" />
            <span>{back.label ?? messages.navigation.previousLevel}</span>
          </BreadcrumbLink>
          <span className="mf-page-breadcrumb__divider" aria-hidden="true" />
        </>
      ) : null}
      <BreadcrumbList>
        {items.map((item, index) => {
          const current = index === items.length - 1;
          return (
            <Fragment key={item.id ?? item.href ?? index}>
              <BreadcrumbItem>
                {current ? (
                  <BreadcrumbPage>{item.label}</BreadcrumbPage>
                ) : item.href ? (
                  <BreadcrumbLink href={item.href} onClick={item.onClick}>
                    {item.label}
                  </BreadcrumbLink>
                ) : (
                  <span className="mf-breadcrumb__link">{item.label}</span>
                )}
              </BreadcrumbItem>
              {current ? null : <BreadcrumbSeparator />}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function paginationRange(
  current: number,
  total: number,
): Array<number | "ellipsis-start" | "ellipsis-end"> {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, "ellipsis-end", total];
  if (current >= total - 3) {
    return [1, "ellipsis-start", total - 4, total - 3, total - 2, total - 1, total];
  }
  return [1, "ellipsis-start", current - 1, current, current + 1, "ellipsis-end", total];
}

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, "onChange"> {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  previousLabel?: string;
  nextLabel?: string;
  size?: ControlSize;
  disabled?: boolean;
}

export function Pagination({
  page,
  pageCount,
  onPageChange,
  previousLabel,
  nextLabel,
  size,
  disabled = false,
  className,
  ...props
}: PaginationProps) {
  const { messages } = useLocale();
  if (pageCount <= 0) return null;
  const safePage = Math.max(1, Math.min(pageCount, page));
  const items = paginationRange(safePage, pageCount);
  const goTo = (nextPage: number) =>
    onPageChange(Math.max(1, Math.min(pageCount, nextPage)));

  return (
    <nav
      className={cn("mf-pagination", controlSizeClass(size), className)}
      aria-label={messages.navigation.pagination}
      {...props}
    >
      <button
        type="button"
        className="mf-pagination__button"
        aria-label={previousLabel ?? messages.navigation.previousPage}
        disabled={disabled || safePage === 1}
        onClick={() => goTo(safePage - 1)}
      >
        <ChevronLeft size={14} aria-hidden="true" />
      </button>
      {items.map((item) =>
        typeof item === "number" ? (
          <button
            type="button"
            className="mf-pagination__button"
            key={item}
            aria-current={item === safePage ? "page" : undefined}
            aria-label={messages.navigation.page(item)}
            disabled={disabled}
            onClick={() => goTo(item)}
          >
            {item}
          </button>
        ) : (
          <span className="mf-pagination__ellipsis" key={item} aria-hidden="true">
            <MoreHorizontal size={14} />
          </span>
        ),
      )}
      <button
        type="button"
        className="mf-pagination__button"
        aria-label={nextLabel ?? messages.navigation.nextPage}
        disabled={disabled || safePage === pageCount}
        onClick={() => goTo(safePage + 1)}
      >
        <ChevronRight size={14} aria-hidden="true" />
      </button>
    </nav>
  );
}

export interface StepItem {
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface StepperProps extends HTMLAttributes<HTMLOListElement> {
  steps: StepItem[];
  current: number;
  onStepClick?: (index: number) => void;
  orientation?: "horizontal" | "vertical";
}

export function Stepper({
  steps,
  current,
  onStepClick,
  orientation = "horizontal",
  className,
  ...props
}: StepperProps) {
  const { messages } = useLocale();
  return (
    <ol
      className={cn("mf-stepper", `mf-stepper--${orientation}`, className)}
      aria-label={messages.navigation.progressSteps}
      {...props}
    >
      {steps.map((step, index) => {
        const complete = index < current;
        const active = index === current;
        const content = (
          <>
            <span
              className={cn(
                "mf-stepper__marker",
                complete && "is-complete",
                active && "is-active",
              )}
            >
              {complete ? <Check size={11} aria-hidden="true" /> : index + 1}
            </span>
            <span className="mf-stepper__copy">
              <span className="mf-stepper__label">{step.label}</span>
              {step.description ? (
                <span className="mf-stepper__description">{step.description}</span>
              ) : null}
            </span>
          </>
        );

        return (
          <li
            key={index}
            className={cn(
              "mf-stepper__item",
              complete && "is-complete",
              active && "is-active",
              step.disabled && "is-disabled",
            )}
            aria-current={active ? "step" : undefined}
          >
            {onStepClick ? (
              <button
                type="button"
                className="mf-stepper__button"
                disabled={step.disabled}
                onClick={() => onStepClick(index)}
              >
                {content}
              </button>
            ) : (
              <span className="mf-stepper__button">{content}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function Toolbar({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div role="toolbar" className={cn("mf-toolbar", className)} {...props} />;
}

export function ToolbarGroup({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mf-toolbar__group", className)} {...props} />;
}

export function ToolbarSeparator({
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn("mf-toolbar__separator", className)}
      aria-hidden="true"
      {...props}
    />
  );
}
