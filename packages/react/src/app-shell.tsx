import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { useControllableState } from "./hooks";
import { useLocale } from "./locale";
import { cn } from "./utils";

export interface AppShellContextValue {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  contentId: string;
  isMobile: boolean;
}

const AppShellContext = createContext<AppShellContextValue | null>(null);
const MOBILE_NAV_QUERY = "(max-width: 900px)";

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);

  return matches;
}

function focusableElements(container: HTMLElement) {
  return [
    ...container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ].filter((element) => !element.hasAttribute("hidden"));
}

export function useAppShell() {
  const context = useContext(AppShellContext);
  if (!context) throw new Error("useAppShell must be used inside AppShell.");
  return context;
}

export function useOptionalAppShell() {
  return useContext(AppShellContext);
}

export interface SkipLinkProps extends HTMLAttributes<HTMLAnchorElement> {
  href: string;
}

export const SkipLink = forwardRef<HTMLAnchorElement, SkipLinkProps>(
  ({ className, children, ...props }, ref) => {
    const { messages } = useLocale();
    return (
      <a ref={ref} className={cn("mf-skip-link", className)} {...props}>
        {children ?? messages.navigation.skipToContent}
      </a>
    );
  },
);
SkipLink.displayName = "SkipLink";

export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
  header?: ReactNode;
  primarySidebar?: ReactNode;
  sidebar?: ReactNode;
  children: ReactNode;
  sidebarOpen?: boolean;
  defaultSidebarOpen?: boolean;
  onSidebarOpenChange?: (open: boolean) => void;
  sidebarCollapsed?: boolean;
  defaultSidebarCollapsed?: boolean;
  onSidebarCollapsedChange?: (collapsed: boolean) => void;
  contentId?: string;
  mainClassName?: string;
}

export const AppShell = forwardRef<HTMLDivElement, AppShellProps>(
  (
    {
      header,
      primarySidebar,
      sidebar,
      children,
      sidebarOpen,
      defaultSidebarOpen = false,
      onSidebarOpenChange,
      sidebarCollapsed,
      defaultSidebarCollapsed = false,
      onSidebarCollapsedChange,
      contentId,
      className,
      mainClassName,
      ...props
    },
    ref,
  ) => {
    const { messages } = useLocale();
    const generatedContentId = useId();
    const resolvedContentId = contentId ?? `mf-content-${generatedContentId}`;
    const rootRef = useRef<HTMLDivElement>(null);
    const wasSidebarOpen = useRef(false);
    const isMobile = useMediaQuery(MOBILE_NAV_QUERY);
    const hasSidebar = Boolean(sidebar);
    const hasPrimarySidebar = Boolean(primarySidebar);
    const [open, setOpen] = useControllableState({
      value: sidebarOpen,
      defaultValue: defaultSidebarOpen,
      onChange: onSidebarOpenChange,
    });
    const [collapsed, setCollapsed] = useControllableState({
      value: sidebarCollapsed,
      defaultValue: defaultSidebarCollapsed,
      onChange: onSidebarCollapsedChange,
    });

    useEffect(() => {
      const shell = rootRef.current;
      const sidebarElement = shell?.querySelector<HTMLElement>(".mf-sidebar");
      if (!sidebarElement) return;

      if (isMobile && !open) {
        sidebarElement.setAttribute("inert", "");
        sidebarElement.setAttribute("aria-hidden", "true");
      } else {
        sidebarElement.removeAttribute("inert");
        sidebarElement.removeAttribute("aria-hidden");
      }
    }, [hasSidebar, isMobile, open]);

    useEffect(() => {
      const shell = rootRef.current;
      if (!isMobile || !shell) {
        wasSidebarOpen.current = false;
        return;
      }

      const sidebarElement = shell.querySelector<HTMLElement>(".mf-sidebar");
      if (!open) {
        if (wasSidebarOpen.current) {
          wasSidebarOpen.current = false;
          const focusTarget =
            shell.querySelector<HTMLElement>(".mf-sidebar-trigger") ??
            shell.querySelector<HTMLElement>(".mf-primary-navigation__item.is-active") ??
            shell.querySelector<HTMLElement>(".mf-primary-navigation__item");
          focusTarget?.focus();
        }
        return;
      }

      wasSidebarOpen.current = true;
      const animationFrame = window.requestAnimationFrame(() => {
        const close = sidebarElement?.querySelector<HTMLElement>(
          ".mf-sidebar__mobile-close",
        );
        (close ?? focusableElements(sidebarElement ?? shell)[0])?.focus();
      });

      const handleKeyDown = (event: globalThis.KeyboardEvent) => {
        if (event.key === "Escape") {
          event.preventDefault();
          setOpen(false);
          return;
        }
        if (event.key !== "Tab" || !sidebarElement) return;

        const focusable = focusableElements(sidebarElement);
        if (!focusable.length) {
          event.preventDefault();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      };

      document.addEventListener("keydown", handleKeyDown);
      return () => {
        window.cancelAnimationFrame(animationFrame);
        document.removeEventListener("keydown", handleKeyDown);
      };
    }, [isMobile, open, setOpen]);

    return (
      <AppShellContext.Provider
        value={{
          sidebarOpen: open,
          setSidebarOpen: setOpen,
          sidebarCollapsed: collapsed,
          setSidebarCollapsed: setCollapsed,
          contentId: resolvedContentId,
          isMobile,
        }}
      >
        <div
          ref={(node) => {
            rootRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          className={cn("mf-app-shell", className)}
          data-header={header ? true : undefined}
          data-has-primary-sidebar={hasPrimarySidebar || undefined}
          data-sidebar-open={open || undefined}
          data-sidebar-collapsed={collapsed || undefined}
          {...props}
        >
          <SkipLink href={`#${resolvedContentId}`} />
          {header ? (
            <div className="mf-app-shell__header">
              {sidebar ? <SidebarTrigger /> : null}
              <div className="mf-app-shell__header-content">{header}</div>
            </div>
          ) : null}
          <div className="mf-app-shell__body">
            {primarySidebar}
            {sidebar}
            <main
              id={resolvedContentId}
              className={cn("mf-app-shell__main", mainClassName)}
              tabIndex={-1}
            >
              {children}
            </main>
          </div>
          {sidebar ? (
            <button
              type="button"
              className="mf-app-shell__backdrop"
              aria-label={messages.navigation.closeNavigation}
              onClick={() => setOpen(false)}
            />
          ) : null}
        </div>
      </AppShellContext.Provider>
    );
  },
);
AppShell.displayName = "AppShell";

export interface PrimaryNavigationItem {
  id: string;
  label: string;
  icon: ReactNode;
  href?: string;
  external?: boolean;
  disabled?: boolean;
}

export interface PrimaryNavigationProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "onSelect"
> {
  items: PrimaryNavigationItem[];
  activeId?: string;
  label?: string;
  header?: ReactNode;
  footer?: ReactNode;
  onItemSelect?: (item: PrimaryNavigationItem) => void;
  openSecondaryNavigation?: boolean;
}

export function PrimaryNavigation({
  items,
  activeId,
  label,
  header,
  footer,
  onItemSelect,
  openSecondaryNavigation = true,
  className,
  ...props
}: PrimaryNavigationProps) {
  const { messages } = useLocale();
  const shell = useOptionalAppShell();

  const selectItem = (item: PrimaryNavigationItem) => {
    if (item.disabled) return;
    onItemSelect?.(item);
    if (openSecondaryNavigation && shell?.isMobile) shell.setSidebarOpen(true);
  };

  return (
    <nav
      className={cn("mf-primary-navigation", className)}
      aria-label={label ?? messages.navigation.primaryNavigation}
      {...props}
    >
      {header ? <div className="mf-primary-navigation__header">{header}</div> : null}
      <ul className="mf-primary-navigation__list">
        {items.map((item) => {
          const active = item.id === activeId;
          const itemClassName = cn(
            "mf-primary-navigation__item",
            active && "is-active",
            item.disabled && "is-disabled",
          );
          const content = (
            <>
              <span className="mf-primary-navigation__icon" aria-hidden="true">
                {item.icon}
              </span>
              <span className="mf-primary-navigation__tooltip" aria-hidden="true">
                {item.label}
              </span>
            </>
          );

          return (
            <li className="mf-primary-navigation__list-item" key={item.id}>
              {item.href ? (
                <a
                  className={itemClassName}
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  aria-current={active ? "page" : undefined}
                  aria-label={item.label}
                  aria-disabled={item.disabled || undefined}
                  tabIndex={item.disabled ? -1 : undefined}
                  onClick={(event) => {
                    if (item.disabled) {
                      event.preventDefault();
                      return;
                    }
                    selectItem(item);
                  }}
                >
                  {content}
                </a>
              ) : (
                <button
                  className={itemClassName}
                  type="button"
                  aria-label={item.label}
                  aria-pressed={active}
                  disabled={item.disabled}
                  onClick={() => selectItem(item)}
                >
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {footer ? <div className="mf-primary-navigation__footer">{footer}</div> : null}
    </nav>
  );
}
PrimaryNavigation.displayName = "PrimaryNavigation";

export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  header?: ReactNode;
  footer?: ReactNode;
  collapsible?: boolean;
}

export function Sidebar({
  header,
  footer,
  collapsible = true,
  className,
  children,
  ...props
}: SidebarProps) {
  const { sidebarCollapsed, setSidebarCollapsed, setSidebarOpen } = useAppShell();
  const { messages } = useLocale();

  return (
    <aside
      className={cn("mf-sidebar", className)}
      data-collapsed={sidebarCollapsed || undefined}
      {...props}
    >
      <button
        type="button"
        className="mf-sidebar__mobile-close"
        aria-label={messages.navigation.closeNavigation}
        onClick={() => setSidebarOpen(false)}
      >
        <X size={15} aria-hidden="true" />
      </button>
      {header ? <div className="mf-sidebar__header">{header}</div> : null}
      <div className="mf-sidebar__content">{children}</div>
      {footer ? <div className="mf-sidebar__footer">{footer}</div> : null}
      {collapsible ? (
        <button
          type="button"
          className="mf-sidebar__collapse"
          aria-label={
            sidebarCollapsed
              ? messages.navigation.expandSidebar
              : messages.navigation.collapseSidebar
          }
          aria-pressed={sidebarCollapsed}
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen size={14} aria-hidden="true" />
          ) : (
            <PanelLeftClose size={14} aria-hidden="true" />
          )}
          <span>
            {sidebarCollapsed
              ? messages.navigation.expandSidebar
              : messages.navigation.collapseSidebar}
          </span>
        </button>
      ) : null}
    </aside>
  );
}

export interface SidebarTriggerProps extends Omit<
  HTMLAttributes<HTMLButtonElement>,
  "onClick"
> {
  label?: string;
}

export const SidebarTrigger = forwardRef<HTMLButtonElement, SidebarTriggerProps>(
  ({ label, className, ...props }, ref) => {
    const { setSidebarOpen } = useAppShell();
    const { messages } = useLocale();
    return (
      <button
        ref={ref}
        type="button"
        className={cn("mf-sidebar-trigger", className)}
        aria-label={label ?? messages.navigation.openNavigation}
        onClick={() => setSidebarOpen(true)}
        {...props}
      >
        <Menu size={16} aria-hidden="true" />
      </button>
    );
  },
);
SidebarTrigger.displayName = "SidebarTrigger";

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  breadcrumbs?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  status?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({
  breadcrumbs,
  title,
  description,
  status,
  actions,
  className,
  ...props
}: PageHeaderProps) {
  return (
    <header className={cn("mf-page-header", className)} {...props}>
      {breadcrumbs ? (
        <div className="mf-page-header__breadcrumbs">{breadcrumbs}</div>
      ) : null}
      <div className="mf-page-header__main">
        <div className="mf-page-header__copy">
          <div className="mf-page-header__title-row">
            <h1>{title}</h1>
            {status}
          </div>
          {description ? <p>{description}</p> : null}
        </div>
        {actions ? <div className="mf-page-header__actions">{actions}</div> : null}
      </div>
    </header>
  );
}
