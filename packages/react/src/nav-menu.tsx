import {
  forwardRef,
  useEffect,
  useState,
  type ComponentPropsWithoutRef,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import * as NavigationMenuPrimitive from "@radix-ui/react-navigation-menu";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Badge, type BadgeProps } from "./actions";
import { useOptionalAppShell } from "./app-shell";
import { useLocale } from "./locale";
import { cn } from "./utils";

export interface NavMenuBadge {
  label: ReactNode;
  tone?: BadgeProps["tone"];
}

export interface NavMenuItem {
  id: string;
  label: ReactNode;
  href?: string;
  icon?: ReactNode;
  badge?: NavMenuBadge;
  description?: ReactNode;
  disabled?: boolean;
  external?: boolean;
  children?: NavMenuItem[];
}

export interface NavMenuGroup {
  id: string;
  label?: ReactNode;
  items: NavMenuItem[];
}

export interface NavMenuProps extends Omit<HTMLAttributes<HTMLElement>, "onChange"> {
  groups: NavMenuGroup[];
  activeId?: string;
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  onNavigate?: (item: NavMenuItem) => void;
}

function includesActive(item: NavMenuItem, activeId?: string): boolean {
  if (item.id === activeId) return true;
  return item.children?.some((child) => includesActive(child, activeId)) ?? false;
}

function NavItem({
  item,
  activeId,
  expanded,
  onToggle,
  onNavigate,
}: {
  item: NavMenuItem;
  activeId?: string;
  expanded: Set<string>;
  onToggle: (id: string) => void;
  onNavigate?: (item: NavMenuItem) => void;
}) {
  const active = item.id === activeId;
  const containsActive = includesActive(item, activeId);
  const hasChildren = Boolean(item.children?.length);
  const isOpen = expanded.has(item.id);
  const sharedProps = {
    className: cn(
      "mf-nav-menu__item",
      active && "is-active",
      containsActive && !active && "has-active-child",
      item.disabled && "is-disabled",
    ),
    "aria-current": active ? ("page" as const) : undefined,
  };

  if (hasChildren) {
    return (
      <li className="mf-nav-menu__li">
        <button
          type="button"
          {...sharedProps}
          className={cn(sharedProps.className, "mf-nav-menu__item--button")}
          aria-expanded={isOpen}
          disabled={item.disabled}
          onClick={() => onToggle(item.id)}
        >
          {item.icon ? <span className="mf-nav-menu__icon">{item.icon}</span> : null}
          <span className="mf-nav-menu__label">{item.label}</span>
          {item.badge ? (
            <Badge tone={item.badge.tone} className="mf-nav-menu__badge">
              {item.badge.label}
            </Badge>
          ) : null}
          <ChevronRight className="mf-nav-menu__chevron" size={12} aria-hidden="true" />
        </button>
        {isOpen ? (
          <ul className="mf-nav-menu__sublist">
            {item.children?.map((child) => (
              <NavItem
                key={child.id}
                item={child}
                activeId={activeId}
                expanded={expanded}
                onToggle={onToggle}
                onNavigate={onNavigate}
              />
            ))}
          </ul>
        ) : null}
      </li>
    );
  }

  return (
    <li className="mf-nav-menu__li">
      <a
        {...sharedProps}
        href={item.href}
        target={item.external ? "_blank" : undefined}
        rel={item.external ? "noreferrer" : undefined}
        aria-disabled={item.disabled || undefined}
        onClick={(event) => {
          if (item.disabled) {
            event.preventDefault();
            return;
          }
          onNavigate?.(item);
        }}
      >
        {item.icon ? <span className="mf-nav-menu__icon">{item.icon}</span> : null}
        <span className="mf-nav-menu__copy">
          <span className="mf-nav-menu__label">{item.label}</span>
          {item.description ? (
            <small className="mf-nav-menu__description">{item.description}</small>
          ) : null}
        </span>
        {item.badge ? (
          <Badge tone={item.badge.tone} className="mf-nav-menu__badge">
            {item.badge.label}
          </Badge>
        ) : null}
      </a>
    </li>
  );
}

export const NavMenu = forwardRef<HTMLElement, NavMenuProps>(
  (
    {
      groups,
      activeId,
      expanded,
      defaultExpanded = [],
      onExpandedChange,
      onNavigate,
      className,
      ...props
    },
    ref,
  ) => {
    const { messages } = useLocale();
    const shell = useOptionalAppShell();
    const [internalExpanded, setInternalExpanded] = useState(
      () => new Set(defaultExpanded),
    );
    const expandedIds = new Set(expanded ?? internalExpanded);

    useEffect(() => {
      if (!activeId) return;
      const activeParents: string[] = [];
      const visit = (items: NavMenuItem[], parents: string[]) => {
        items.forEach((item) => {
          if (item.id === activeId) activeParents.push(...parents);
          if (item.children) visit(item.children, [...parents, item.id]);
        });
      };
      groups.forEach((group) => visit(group.items, []));
      if (!activeParents.length) return;
      if (expanded === undefined) {
        setInternalExpanded((current) => new Set([...current, ...activeParents]));
      } else {
        onExpandedChange?.([...new Set([...expanded, ...activeParents])]);
      }
    }, [activeId, expanded, groups, onExpandedChange]);

    const toggle = (id: string) => {
      const next = new Set(expandedIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      const values = [...next];
      if (expanded === undefined) setInternalExpanded(next);
      onExpandedChange?.(values);
    };

    return (
      <nav
        ref={ref}
        className={cn("mf-nav-menu", className)}
        aria-label={messages.navigation.appNavigation}
        {...props}
      >
        {groups.map((group) => (
          <section className="mf-nav-menu__group" key={group.id}>
            {group.label ? (
              <h2 className="mf-nav-menu__group-label">{group.label}</h2>
            ) : null}
            <ul className="mf-nav-menu__list">
              {group.items.map((item) => (
                <NavItem
                  key={item.id}
                  item={item}
                  activeId={activeId}
                  expanded={expandedIds}
                  onToggle={toggle}
                  onNavigate={(item) => {
                    shell?.setSidebarOpen(false);
                    onNavigate?.(item);
                  }}
                />
              ))}
            </ul>
          </section>
        ))}
      </nav>
    );
  },
);
NavMenu.displayName = "NavMenu";

export interface NavigationMenuItem {
  id: string;
  label: ReactNode;
  href?: string;
  active?: boolean;
  external?: boolean;
  children?: Array<Omit<NavigationMenuItem, "children">>;
}

export interface NavigationMenuProps extends Omit<
  ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Root>,
  "children"
> {
  items: NavigationMenuItem[];
  label?: string;
}

export function NavigationMenu({
  items,
  label,
  className,
  ...props
}: NavigationMenuProps) {
  const { messages } = useLocale();
  return (
    <NavigationMenuPrimitive.Root
      className={cn("mf-top-nav", className)}
      aria-label={label ?? messages.navigation.appNavigation}
      {...props}
    >
      <NavigationMenuPrimitive.List className="mf-top-nav__list">
        {items.map((item) => (
          <NavigationMenuPrimitive.Item key={item.id} value={item.id}>
            {item.children?.length ? (
              <>
                <NavigationMenuPrimitive.Trigger
                  className="mf-top-nav__trigger"
                  data-active={item.active || undefined}
                >
                  {item.label}
                  <ChevronDown size={12} aria-hidden="true" />
                </NavigationMenuPrimitive.Trigger>
                <NavigationMenuPrimitive.Content className="mf-top-nav__flyout">
                  <ul className="mf-top-nav__flyout-list">
                    {item.children.map((child) => (
                      <li key={child.id}>
                        <NavigationMenuPrimitive.Link asChild>
                          <a
                            href={child.href}
                            target={child.external ? "_blank" : undefined}
                            rel={child.external ? "noreferrer" : undefined}
                            aria-current={child.active ? "page" : undefined}
                            data-active={child.active || undefined}
                          >
                            {child.label}
                          </a>
                        </NavigationMenuPrimitive.Link>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuPrimitive.Content>
              </>
            ) : (
              <NavigationMenuPrimitive.Link asChild>
                <a
                  className="mf-top-nav__link"
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noreferrer" : undefined}
                  aria-current={item.active ? "page" : undefined}
                  data-active={item.active || undefined}
                >
                  {item.label}
                </a>
              </NavigationMenuPrimitive.Link>
            )}
          </NavigationMenuPrimitive.Item>
        ))}
      </NavigationMenuPrimitive.List>
      <div className="mf-top-nav__viewport-wrap">
        <NavigationMenuPrimitive.Viewport className="mf-top-nav__viewport" />
      </div>
    </NavigationMenuPrimitive.Root>
  );
}
