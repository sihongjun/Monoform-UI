import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { FileText, ImageOff } from "lucide-react";
import { useLocale } from "./locale";
import { cn } from "./utils";

export interface MasonryColumnItem {
  id: string;
}

export function distributeMasonryItems<T extends MasonryColumnItem>(
  items: T[],
  initialItemIds: ReadonlySet<string>,
  measuredHeights: Readonly<Record<string, number>>,
  columnCount: number,
): T[][] {
  const safeColumnCount = Math.max(1, Math.floor(columnCount));
  const columns = Array.from({ length: safeColumnCount }, () => [] as T[]);
  const heights = Array.from({ length: safeColumnCount }, () => 0);
  const initial = items.filter((item) => initialItemIds.has(item.id));
  const appended = items.filter((item) => !initialItemIds.has(item.id));

  initial.forEach((item, index) => {
    const column = index % safeColumnCount;
    columns[column].push(item);
    heights[column] += measuredHeights[item.id] ?? 0;
  });

  appended.forEach((item) => {
    let target = 0;
    for (let index = 1; index < heights.length; index += 1) {
      if (heights[index] < heights[target]) target = index;
    }
    columns[target].push(item);
    heights[target] += measuredHeights[item.id] ?? 0;
  });

  return columns;
}

export type MediaGridLayout = "grid" | "masonry";

export interface MediaGridItem {
  id: string;
  src: string;
  alt: string;
  title?: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  badge?: ReactNode;
  href?: string;
  onSelect?: () => void;
  loading?: "lazy" | "eager";
}

export interface MediaGridProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  items: MediaGridItem[];
  layout?: MediaGridLayout;
  columns?: number;
  minColumnWidth?: number;
  maxColumns?: number;
  gap?: 2 | 3 | 4 | 5;
  emptyMessage?: ReactNode;
  onSelect?: (item: MediaGridItem) => void;
}

const mediaGapPixels = { 2: 8, 3: 12, 4: 16, 5: 20 } as const;

function MediaTile({
  item,
  onSelect,
}: {
  item: MediaGridItem;
  onSelect?: (item: MediaGridItem) => void;
}) {
  const [failed, setFailed] = useState(false);
  const select = item.onSelect ?? (onSelect ? () => onSelect(item) : undefined);
  const content = (
    <>
      <span className="mf-media-grid__media">
        {failed ? (
          <span className="mf-media-grid__fallback" role="img" aria-label={item.alt}>
            <ImageOff size={18} aria-hidden="true" />
          </span>
        ) : (
          <img
            src={item.src}
            alt={item.alt}
            loading={item.loading ?? "lazy"}
            onError={() => setFailed(true)}
          />
        )}
        {item.badge ? <span className="mf-media-grid__badge">{item.badge}</span> : null}
      </span>
      {item.title || item.description || item.meta ? (
        <span className="mf-media-grid__copy">
          {item.title ? <strong>{item.title}</strong> : null}
          {item.description ? <span>{item.description}</span> : null}
          {item.meta ? <small>{item.meta}</small> : null}
        </span>
      ) : null}
    </>
  );

  return (
    <article className="mf-media-grid__item" data-media-id={item.id}>
      {item.href ? (
        <a className="mf-media-grid__action" href={item.href}>
          {content}
        </a>
      ) : select ? (
        <button className="mf-media-grid__action" type="button" onClick={select}>
          {content}
        </button>
      ) : (
        <div className="mf-media-grid__action">{content}</div>
      )}
    </article>
  );
}

export function MediaGrid({
  items,
  layout = "grid",
  columns,
  minColumnWidth = 220,
  maxColumns = 4,
  gap = 3,
  emptyMessage,
  onSelect,
  className,
  style,
  ...props
}: MediaGridProps) {
  const { messages } = useLocale();
  const rootRef = useRef<HTMLDivElement>(null);
  const observedItems = useRef(new Map<string, ResizeObserver>());
  const [measuredHeights, setMeasuredHeights] = useState<Record<string, number>>({});
  const [measuredColumns, setMeasuredColumns] = useState(columns ?? 1);
  const initialItemIds = useRef<Set<string> | null>(null);
  const currentIds = new Set(items.map((item) => item.id));

  if (!initialItemIds.current) initialItemIds.current = new Set(currentIds);
  const hasInitialItems = [...initialItemIds.current].some((id) => currentIds.has(id));
  if (!hasInitialItems && items.length) initialItemIds.current = new Set(currentIds);

  useEffect(() => {
    if (columns !== undefined) {
      setMeasuredColumns(columns);
      return;
    }
    const node = rootRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;

    const update = (width: number) => {
      const gapPx = mediaGapPixels[gap];
      const next = Math.max(
        1,
        Math.min(
          Math.max(1, Math.floor(maxColumns)),
          Math.floor((width + gapPx) / (Math.max(1, minColumnWidth) + gapPx)),
        ),
      );
      setMeasuredColumns(next);
    };
    const observer = new ResizeObserver((entries) => {
      update(entries[0]?.contentRect.width ?? node.getBoundingClientRect().width);
    });
    observer.observe(node);
    update(node.getBoundingClientRect().width);
    return () => observer.disconnect();
  }, [columns, gap, maxColumns, minColumnWidth]);

  useEffect(
    () => () => {
      observedItems.current.forEach((observer) => observer.disconnect());
      observedItems.current.clear();
    },
    [],
  );

  const observeItem = (id: string) => (node: HTMLElement | null) => {
    const previous = observedItems.current.get(id);
    if (previous) {
      previous.disconnect();
      observedItems.current.delete(id);
    }
    if (!node || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver((entries) => {
      const height = entries[0]?.contentRect.height;
      if (height === undefined) return;
      setMeasuredHeights((current) =>
        current[id] === height ? current : { ...current, [id]: height },
      );
    });
    observer.observe(node);
    observedItems.current.set(id, observer);
  };

  const columnItems =
    layout === "masonry"
      ? distributeMasonryItems(
          items,
          initialItemIds.current ?? new Set<string>(),
          measuredHeights,
          columns ?? measuredColumns,
        )
      : [];

  return (
    <div
      ref={rootRef}
      className={cn("mf-media-grid", layout === "masonry" && "is-masonry", className)}
      data-layout={layout}
      role="list"
      style={
        {
          "--mf-media-gap": `var(--mf-space-${gap})`,
          "--mf-media-min-width": `${Math.max(1, minColumnWidth)}px`,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      {items.length ? (
        layout === "masonry" ? (
          columnItems.map((column, index) => (
            <div className="mf-media-grid__column" key={index} role="presentation">
              {column.map((item) => (
                <div
                  className="mf-media-grid__measured"
                  data-mf-masonry-column={index}
                  key={item.id}
                  ref={observeItem(item.id)}
                  role="listitem"
                >
                  <MediaTile item={item} onSelect={onSelect} />
                </div>
              ))}
            </div>
          ))
        ) : (
          items.map((item) => (
            <div className="mf-media-grid__measured" key={item.id} role="listitem">
              <MediaTile item={item} onSelect={onSelect} />
            </div>
          ))
        )
      ) : (
        <div className="mf-media-grid__empty" role="listitem">
          <ImageOff size={18} aria-hidden="true" />
          <span>{emptyMessage ?? messages.dataWorkbench.emptyList}</span>
        </div>
      )}
    </div>
  );
}

export type DocumentListLayout = "list" | "cards";

export interface DocumentListItem {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  fileType?: ReactNode;
  size?: ReactNode;
  updatedAt?: ReactNode;
  owner?: ReactNode;
  status?: ReactNode;
  tags?: ReactNode;
  icon?: ReactNode;
  href?: string;
  onSelect?: () => void;
  disabled?: boolean;
}

export interface DocumentListProps extends Omit<
  HTMLAttributes<HTMLUListElement>,
  "onSelect"
> {
  items: DocumentListItem[];
  layout?: DocumentListLayout;
  emptyMessage?: ReactNode;
  onSelect?: (item: DocumentListItem) => void;
}

export function DocumentList({
  items,
  layout = "list",
  emptyMessage,
  onSelect,
  className,
  ...props
}: DocumentListProps) {
  const { messages } = useLocale();

  return (
    <ul className={cn("mf-document-list", className)} data-layout={layout} {...props}>
      {items.length ? (
        items.map((item) => {
          const select = item.onSelect ?? (onSelect ? () => onSelect(item) : undefined);
          const title = item.href ? (
            <a href={item.href}>{item.title}</a>
          ) : select ? (
            <button type="button" disabled={item.disabled} onClick={select}>
              {item.title}
            </button>
          ) : (
            <strong>{item.title}</strong>
          );

          return (
            <li key={item.id} data-disabled={item.disabled || undefined}>
              <span className="mf-document-list__icon">
                {item.icon ?? <FileText size={17} aria-hidden="true" />}
              </span>
              <span className="mf-document-list__copy">
                {title}
                {item.description ? <span>{item.description}</span> : null}
                {item.tags ? (
                  <span className="mf-document-list__tags">{item.tags}</span>
                ) : null}
              </span>
              <span className="mf-document-list__meta">
                {item.fileType ? <span>{item.fileType}</span> : null}
                {item.size ? <span>{item.size}</span> : null}
                {item.updatedAt ? <span>{item.updatedAt}</span> : null}
                {item.owner ? <span>{item.owner}</span> : null}
              </span>
              {item.status ? (
                <span className="mf-document-list__status">{item.status}</span>
              ) : null}
            </li>
          );
        })
      ) : (
        <li className="mf-document-list__empty">
          <FileText size={17} aria-hidden="true" />
          <span>{emptyMessage ?? messages.dataWorkbench.emptyList}</span>
        </li>
      )}
    </ul>
  );
}
