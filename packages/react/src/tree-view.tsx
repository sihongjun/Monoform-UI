import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { ChevronRight } from "lucide-react";
import { useControllableState } from "./hooks";
import { useLocale } from "./locale";
import { cn } from "./utils";

export interface TreeViewNode {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  children?: TreeViewNode[];
}

export interface TreeViewProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  nodes: TreeViewNode[];
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  selected?: string;
  onSelect?: (node: TreeViewNode) => void;
}

interface FlatTreeViewNode extends TreeViewNode {
  level: number;
}

function flattenTreeView(nodes: TreeViewNode[], expanded: Set<string>, level = 1) {
  const result: FlatTreeViewNode[] = [];
  nodes.forEach((node) => {
    result.push({ ...node, level });
    if (node.children?.length && expanded.has(node.id)) {
      result.push(...flattenTreeView(node.children, expanded, level + 1));
    }
  });
  return result;
}

export function TreeView({
  nodes,
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  selected,
  onSelect,
  className,
  ...props
}: TreeViewProps) {
  const { messages } = useLocale();
  const treeId = useId();
  const [currentExpanded, setExpanded] = useControllableState({
    value: expanded,
    defaultValue: defaultExpanded,
    onChange: onExpandedChange,
  });
  const [activeIndex, setActiveIndex] = useState(0);
  const itemRefs = useRef(new Map<string, HTMLButtonElement>());
  const expandedSet = new Set(currentExpanded);
  const flat = flattenTreeView(nodes, expandedSet);

  const setExpandedNode = (id: string, open: boolean) =>
    setExpanded(
      open
        ? [...new Set([...currentExpanded, id])]
        : currentExpanded.filter((item) => item !== id),
    );
  const focus = (index: number) => {
    const next = Math.max(0, Math.min(flat.length - 1, index));
    setActiveIndex(next);
    itemRefs.current.get(flat[next]?.id)?.focus();
  };

  return (
    <div
      className={cn("mf-tree-view", className)}
      role="tree"
      id={treeId}
      aria-label={messages.dataWorkbench.treeView}
      {...props}
    >
      {flat.map((node, index) => {
        const isOpen = expandedSet.has(node.id);
        const hasChildren = Boolean(node.children?.length);
        return (
          <div
            className="mf-tree-view__row"
            key={node.id}
            style={{ "--mf-tree-level": node.level - 1 } as CSSProperties}
          >
            <button
              ref={(element) => {
                if (element) itemRefs.current.set(node.id, element);
                else itemRefs.current.delete(node.id);
              }}
              type="button"
              role="treeitem"
              aria-level={node.level}
              aria-expanded={hasChildren ? isOpen : undefined}
              aria-selected={selected === node.id}
              aria-label={
                hasChildren
                  ? `${typeof node.label === "string" ? node.label : node.id}, ${isOpen ? messages.dataWorkbench.collapseNode : messages.dataWorkbench.expandNode}`
                  : undefined
              }
              disabled={node.disabled}
              tabIndex={index === activeIndex ? 0 : -1}
              className="mf-tree-view__item"
              onFocus={() => setActiveIndex(index)}
              onClick={() => {
                if (!node.disabled) onSelect?.(node);
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  focus(index + 1);
                } else if (event.key === "ArrowUp") {
                  event.preventDefault();
                  focus(index - 1);
                } else if (event.key === "ArrowRight" && hasChildren) {
                  event.preventDefault();
                  setExpandedNode(node.id, true);
                } else if (event.key === "ArrowLeft" && hasChildren) {
                  event.preventDefault();
                  setExpandedNode(node.id, false);
                } else if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect?.(node);
                }
              }}
            >
              <span
                className={cn(
                  "mf-tree-view__toggle",
                  !hasChildren && "is-empty",
                  isOpen && "is-open",
                )}
                aria-hidden="true"
                onClick={(event) => {
                  event.stopPropagation();
                  if (hasChildren) setExpandedNode(node.id, !isOpen);
                }}
              >
                <ChevronRight size={12} />
              </span>
              {node.icon ? <span className="mf-tree-view__icon">{node.icon}</span> : null}
              <span className="mf-tree-view__copy">
                <span>{node.label}</span>
                {node.description ? <small>{node.description}</small> : null}
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
