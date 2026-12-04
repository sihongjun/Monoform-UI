import {
  useMemo,
  useRef,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type TableHTMLAttributes,
} from "react";
import {
  ArrowDown,
  ArrowUp,
  MoreHorizontal,
  Pin,
  PinOff,
  Plus,
  SearchX,
  Trash2,
} from "lucide-react";
import { Badge, Button, IconButton } from "./actions";
import { Checkbox, Input, Select } from "./forms";
import { useControllableState } from "./hooks";
import { useLocale } from "./locale";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./overlays";
import { SegmentedControl } from "./actions";
import { cn } from "./utils";

export type FilterFieldType = "text" | "number" | "date" | "select";
export type FilterOperator =
  | "contains"
  | "equals"
  | "not-equals"
  | "greater-than"
  | "less-than"
  | "before"
  | "after"
  | "is-empty"
  | "is-not-empty";

export interface FilterField {
  id: string;
  label: string;
  type: FilterFieldType;
  options?: Array<{ value: string; label: string }>;
}

export interface FilterRule {
  id: string;
  field: string;
  operator: FilterOperator;
  value: string;
}

export interface FilterBuilderProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "defaultValue"
> {
  fields: FilterField[];
  value?: FilterRule[];
  defaultValue?: FilterRule[];
  onValueChange?: (rules: FilterRule[]) => void;
  match?: "all" | "any";
  defaultMatch?: "all" | "any";
  onMatchChange?: (match: "all" | "any") => void;
}

const operatorsByType: Record<FilterFieldType, FilterOperator[]> = {
  text: ["contains", "equals", "not-equals", "is-empty", "is-not-empty"],
  number: ["equals", "greater-than", "less-than", "is-empty", "is-not-empty"],
  date: ["equals", "before", "after", "is-empty", "is-not-empty"],
  select: ["equals", "not-equals", "is-empty", "is-not-empty"],
};

const operatorLabels: Record<FilterOperator, string> = {
  contains: "包含",
  equals: "等于",
  "not-equals": "不等于",
  "greater-than": "大于",
  "less-than": "小于",
  before: "早于",
  after: "晚于",
  "is-empty": "为空",
  "is-not-empty": "不为空",
};

const englishOperatorLabels: Record<FilterOperator, string> = {
  contains: "Contains",
  equals: "Equals",
  "not-equals": "Does not equal",
  "greater-than": "Greater than",
  "less-than": "Less than",
  before: "Before",
  after: "After",
  "is-empty": "Is empty",
  "is-not-empty": "Is not empty",
};

export function FilterBuilder({
  fields,
  value,
  defaultValue = [],
  onValueChange,
  match,
  defaultMatch = "all",
  onMatchChange,
  className,
  ...props
}: FilterBuilderProps) {
  const { messages, locale } = useLocale();
  const [rules, setRules] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const [currentMatch, setCurrentMatch] = useControllableState({
    value: match,
    defaultValue: defaultMatch,
    onChange: onMatchChange,
  });
  const nextId = useRef(1);

  const addRule = () => {
    const field = fields[0];
    if (!field) return;
    setRules([
      ...rules,
      {
        id: `filter-${Date.now()}-${nextId.current++}`,
        field: field.id,
        operator: operatorsByType[field.type][0],
        value: "",
      },
    ]);
  };

  const labels = locale.startsWith("zh") ? operatorLabels : englishOperatorLabels;

  return (
    <div className={cn("mf-filter-builder", className)} {...props}>
      <div className="mf-filter-builder__topbar">
        <SegmentedControl
          ariaLabel={messages.dataWorkbench.field}
          size="sm"
          value={currentMatch}
          onValueChange={setCurrentMatch}
          options={[
            { value: "all", label: messages.dataWorkbench.matchAll },
            { value: "any", label: messages.dataWorkbench.matchAny },
          ]}
        />
        <Button
          type="button"
          size="sm"
          variant="secondary"
          leadingIcon={<Plus aria-hidden="true" />}
          onClick={addRule}
          disabled={!fields.length}
        >
          {messages.dataWorkbench.addCondition}
        </Button>
      </div>
      {rules.length ? (
        <div className="mf-filter-builder__rules">
          {rules.map((rule, index) => {
            const field = fields.find((item) => item.id === rule.field) ?? fields[0];
            if (!field) return null;
            const operators = operatorsByType[field.type];
            const needsValue =
              rule.operator !== "is-empty" && rule.operator !== "is-not-empty";
            const fieldLabel = field.label;
            const operatorLabel = labels[rule.operator];
            const selectedOption = field.options?.find(
              (option) => option.value === rule.value,
            );
            return (
              <div className="mf-filter-builder__rule" key={rule.id}>
                <span className="mf-filter-builder__join">
                  {index === 0
                    ? messages.dataWorkbench.matchAll
                    : currentMatch === "all"
                      ? "AND"
                      : "OR"}
                </span>
                <Select
                  className="mf-filter-builder__select"
                  width="full"
                  value={field.id}
                  options={fields.map((item) => ({ value: item.id, label: item.label }))}
                  aria-label={`${messages.dataWorkbench.field}: ${fieldLabel}`}
                  onValueChange={(nextField) => {
                    const selectedField = fields.find((item) => item.id === nextField);
                    if (!selectedField) return;
                    setRules(
                      rules.map((item) =>
                        item.id === rule.id
                          ? {
                              ...item,
                              field: nextField,
                              operator: operatorsByType[selectedField.type][0],
                              value: "",
                            }
                          : item,
                      ),
                    );
                  }}
                />
                <Select
                  className="mf-filter-builder__select"
                  width="full"
                  value={rule.operator}
                  options={operators.map((operator) => ({
                    value: operator,
                    label: labels[operator],
                  }))}
                  aria-label={`${messages.dataWorkbench.operator}: ${operatorLabel}`}
                  onValueChange={(nextOperator) =>
                    setRules(
                      rules.map((item) =>
                        item.id === rule.id
                          ? { ...item, operator: nextOperator as FilterOperator }
                          : item,
                      ),
                    )
                  }
                />
                {needsValue ? (
                  field.type === "select" ? (
                    <Select
                      className="mf-filter-builder__value"
                      width="full"
                      value={rule.value}
                      options={field.options ?? []}
                      placeholder={messages.dataWorkbench.value}
                      aria-label={`${messages.dataWorkbench.value}: ${selectedOption?.label ?? rule.value}`}
                      onValueChange={(nextValue) =>
                        setRules(
                          rules.map((item) =>
                            item.id === rule.id ? { ...item, value: nextValue } : item,
                          ),
                        )
                      }
                    />
                  ) : (
                    <Input
                      className="mf-filter-builder__value"
                      type={
                        field.type === "date"
                          ? "date"
                          : field.type === "number"
                            ? "number"
                            : "text"
                      }
                      value={rule.value}
                      placeholder={messages.dataWorkbench.value}
                      aria-label={messages.dataWorkbench.value}
                      onChange={(event) =>
                        setRules(
                          rules.map((item) =>
                            item.id === rule.id
                              ? { ...item, value: event.target.value }
                              : item,
                          ),
                        )
                      }
                    />
                  )
                ) : null}
                <IconButton
                  type="button"
                  label={messages.dataWorkbench.removeCondition}
                  onClick={() => setRules(rules.filter((item) => item.id !== rule.id))}
                >
                  <Trash2 size={13} aria-hidden="true" />
                </IconButton>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mf-filter-builder__empty">
          {messages.dataWorkbench.noConditions}
        </div>
      )}
    </div>
  );
}

export interface ColumnSetting {
  id: string;
  label: string;
  hideable?: boolean;
  width?: number;
}

export interface ColumnSettingsValue {
  order: string[];
  hidden: string[];
  pinned: Record<string, "left" | "right" | undefined>;
  widths: Record<string, number | undefined>;
}

export interface ColumnSettingsProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "defaultValue"
> {
  columns: ColumnSetting[];
  value?: ColumnSettingsValue;
  defaultValue?: ColumnSettingsValue;
  onValueChange?: (value: ColumnSettingsValue) => void;
  onReset?: () => void;
}

function defaultColumnSettings(columns: ColumnSetting[]): ColumnSettingsValue {
  return {
    order: columns.map((column) => column.id),
    hidden: [],
    pinned: {},
    widths: Object.fromEntries(
      columns
        .filter((column) => column.width !== undefined)
        .map((column) => [column.id, column.width]),
    ),
  };
}

export function ColumnSettings({
  columns,
  value,
  defaultValue,
  onValueChange,
  onReset,
  className,
  ...props
}: ColumnSettingsProps) {
  const { messages } = useLocale();
  const fallback = useMemo(() => defaultColumnSettings(columns), [columns]);
  const [settings, setSettings] = useControllableState({
    value,
    defaultValue: defaultValue ?? fallback,
    onChange: onValueChange,
  });
  const ordered = settings.order
    .map((id) => columns.find((column) => column.id === id))
    .filter(Boolean) as ColumnSetting[];

  const update = (next: Partial<ColumnSettingsValue>) =>
    setSettings({ ...settings, ...next });
  const move = (index: number, direction: -1 | 1) => {
    const next = [...settings.order];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    update({ order: next });
  };

  return (
    <section className={cn("mf-column-settings", className)} {...props}>
      <header className="mf-column-settings__header">
        <strong>{messages.dataWorkbench.columnSettings}</strong>
        <button
          type="button"
          onClick={() => {
            const reset = defaultColumnSettings(columns);
            setSettings(reset);
            onReset?.();
          }}
        >
          {messages.dataWorkbench.resetColumns}
        </button>
      </header>
      <ul className="mf-column-settings__list">
        {ordered.map((column, index) => {
          const visible = !settings.hidden.includes(column.id);
          const pinned = settings.pinned[column.id];
          const pinLabel =
            pinned === "left"
              ? messages.dataWorkbench.pinLeft
              : pinned === "right"
                ? messages.dataWorkbench.pinRight
                : messages.dataWorkbench.unpin;
          return (
            <li key={column.id}>
              <div className="mf-column-settings__order">
                <IconButton
                  type="button"
                  label={`${messages.dataWorkbench.moveUp}: ${column.label}`}
                  size="sm"
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  <ArrowUp size={12} aria-hidden="true" />
                </IconButton>
                <IconButton
                  type="button"
                  label={`${messages.dataWorkbench.moveDown}: ${column.label}`}
                  size="sm"
                  disabled={index === ordered.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <ArrowDown size={12} aria-hidden="true" />
                </IconButton>
              </div>
              <Checkbox
                checked={visible}
                disabled={column.hideable === false}
                aria-label={messages.dataWorkbench.hideColumn(column.label)}
                onCheckedChange={(checked) =>
                  update({
                    hidden: checked
                      ? settings.hidden.filter((id) => id !== column.id)
                      : [...settings.hidden, column.id],
                  })
                }
              />
              <span className="mf-column-settings__label">{column.label}</span>
              <span className="mf-column-settings__pin">
                {pinned ? (
                  <Pin size={11} aria-hidden="true" />
                ) : (
                  <PinOff size={11} aria-hidden="true" />
                )}
                <select
                  aria-label={`${column.label}: ${pinLabel}`}
                  value={pinned ?? ""}
                  onChange={(event) =>
                    update({
                      pinned: {
                        ...settings.pinned,
                        [column.id]:
                          event.target.value === "left" || event.target.value === "right"
                            ? event.target.value
                            : undefined,
                      },
                    })
                  }
                >
                  <option value="">{messages.dataWorkbench.unpin}</option>
                  <option value="left">{messages.dataWorkbench.pinLeft}</option>
                  <option value="right">{messages.dataWorkbench.pinRight}</option>
                </select>
              </span>
              <input
                className="mf-column-settings__width"
                type="number"
                min={60}
                max={600}
                step={10}
                value={settings.widths[column.id] ?? column.width ?? 120}
                aria-label={`${column.label} · ${messages.dataWorkbench.columnWidth}`}
                onChange={(event) =>
                  update({
                    widths: {
                      ...settings.widths,
                      [column.id]: Number(event.target.value),
                    },
                  })
                }
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export interface SavedView {
  id: string;
  name: string;
  description?: string;
  shared?: boolean;
  system?: boolean;
}

export interface SavedViewsProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onSelect"
> {
  views: SavedView[];
  activeId?: string;
  onSelect?: (view: SavedView) => void;
  onCreate?: () => void;
  onRename?: (view: SavedView) => void;
  onDelete?: (view: SavedView) => void;
}

export function SavedViews({
  views,
  activeId,
  onSelect,
  onCreate,
  onRename,
  onDelete,
  className,
  ...props
}: SavedViewsProps) {
  const { messages } = useLocale();
  return (
    <section className={cn("mf-saved-views", className)} {...props}>
      <header className="mf-saved-views__header">
        <strong>{messages.dataWorkbench.savedViews}</strong>
        {onCreate ? (
          <Button type="button" size="sm" variant="ghost" onClick={onCreate}>
            <Plus size={12} aria-hidden="true" />
            {messages.dataWorkbench.newView}
          </Button>
        ) : null}
      </header>
      {views.length ? (
        <ul className="mf-saved-views__list">
          {views.map((view) => (
            <li key={view.id}>
              <button
                type="button"
                className="mf-saved-views__item"
                aria-current={view.id === activeId ? "true" : undefined}
                onClick={() => onSelect?.(view)}
              >
                <span>
                  <strong>{view.name}</strong>
                  {view.description ? <small>{view.description}</small> : null}
                </span>
                <Badge tone={view.shared ? "info" : "neutral"}>
                  {view.shared
                    ? messages.dataWorkbench.sharedView
                    : messages.dataWorkbench.privateView}
                </Badge>
              </button>
              {(onRename || onDelete) && !view.system ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <IconButton type="button" label={messages.dataWorkbench.savedViews}>
                      <MoreHorizontal size={13} aria-hidden="true" />
                    </IconButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {onRename ? (
                      <DropdownMenuItem onSelect={() => onRename(view)}>
                        {messages.dataWorkbench.renameView}
                      </DropdownMenuItem>
                    ) : null}
                    {onDelete ? (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={() => onDelete(view)}>
                          {messages.dataWorkbench.deleteView}
                        </DropdownMenuItem>
                      </>
                    ) : null}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mf-saved-views__empty">{messages.dataWorkbench.noViews}</div>
      )}
    </section>
  );
}

export interface BulkActionBarProps extends HTMLAttributes<HTMLDivElement> {
  selectedCount: number;
  onClear?: () => void;
  actions?: ReactNode;
}

export function BulkActionBar({
  selectedCount,
  onClear,
  actions,
  className,
  ...props
}: BulkActionBarProps) {
  const { messages } = useLocale();
  if (!selectedCount) return null;
  return (
    <div
      className={cn("mf-bulk-action-bar", className)}
      role="region"
      aria-label={messages.dataWorkbench.selectedRows(selectedCount)}
      {...props}
    >
      <strong>{messages.dataWorkbench.selectedRows(selectedCount)}</strong>
      <div className="mf-bulk-action-bar__actions">{actions}</div>
      {onClear ? (
        <button type="button" onClick={onClear}>
          {messages.dataWorkbench.clearSelection}
        </button>
      ) : null}
    </div>
  );
}

export interface ListItemData {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  href?: string;
  disabled?: boolean;
  onAction?: () => void;
}

export interface ListProps extends HTMLAttributes<HTMLUListElement> {
  items: ListItemData[];
  emptyMessage?: ReactNode;
}

export function List({ items, emptyMessage, className, ...props }: ListProps) {
  const { messages } = useLocale();
  return (
    <ul className={cn("mf-list", className)} {...props}>
      {items.length ? (
        items.map((item) => (
          <li key={item.id} data-disabled={item.disabled || undefined}>
            {item.leading ? (
              <span className="mf-list__leading">{item.leading}</span>
            ) : null}
            <span className="mf-list__copy">
              {item.href ? (
                <a href={item.href}>{item.title}</a>
              ) : item.onAction ? (
                <button type="button" disabled={item.disabled} onClick={item.onAction}>
                  {item.title}
                </button>
              ) : (
                <strong>{item.title}</strong>
              )}
              {item.description ? <small>{item.description}</small> : null}
            </span>
            {item.meta ? <span className="mf-list__meta">{item.meta}</span> : null}
            {item.trailing ? (
              <span className="mf-list__trailing">{item.trailing}</span>
            ) : null}
          </li>
        ))
      ) : (
        <li className="mf-list__empty">
          <SearchX size={16} aria-hidden="true" />
          <span>{emptyMessage ?? messages.dataWorkbench.emptyList}</span>
        </li>
      )}
    </ul>
  );
}

export interface TableColumn<T> {
  id: string;
  header: ReactNode;
  cell: (row: T, index: number) => ReactNode;
  align?: "left" | "center" | "right";
  width?: number | string;
}

export interface TableProps<T> extends Omit<
  TableHTMLAttributes<HTMLTableElement>,
  "children"
> {
  data: T[];
  columns: Array<TableColumn<T>>;
  getRowKey: (row: T, index: number) => string;
  caption?: ReactNode;
  emptyMessage?: ReactNode;
  onRowClick?: (row: T) => void;
  getRowAriaLabel?: (row: T, index: number) => string;
}

export function Table<T>({
  data,
  columns,
  getRowKey,
  caption,
  emptyMessage,
  onRowClick,
  getRowAriaLabel,
  className,
  ...props
}: TableProps<T>) {
  const { messages } = useLocale();
  const rowAriaLabel = (row: T, rowIndex: number) =>
    getRowAriaLabel?.(row, rowIndex) ?? messages.dataWorkbench.rowAction(rowIndex + 1);
  const tableRegionLabel =
    typeof props["aria-label"] === "string"
      ? props["aria-label"]
      : messages.dataGrid.dataTable;
  const activateRow = (row: T) => onRowClick?.(row);
  const handleRowClick = (event: MouseEvent<HTMLTableRowElement>, row: T) => {
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest("a, button, input, select, textarea, [role='button']")
    ) {
      return;
    }
    activateRow(row);
  };
  return (
    <div
      className={cn("mf-table-wrap", className)}
      role="region"
      aria-label={tableRegionLabel}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Scrollable table regions need keyboard access.
      tabIndex={0}
    >
      <table className="mf-table" {...props}>
        {caption ? <caption>{caption}</caption> : null}
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.id}
                scope="col"
                className={column.align ? `is-${column.align}` : undefined}
                style={{ width: column.width }}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length ? (
            data.map((row, rowIndex) => (
              <tr
                key={getRowKey(row, rowIndex)}
                tabIndex={onRowClick ? 0 : undefined}
                aria-label={onRowClick ? rowAriaLabel(row, rowIndex) : undefined}
                onClick={onRowClick ? (event) => handleRowClick(event, row) : undefined}
                onKeyDown={
                  onRowClick
                    ? (event) => {
                        if (
                          event.target === event.currentTarget &&
                          (event.key === "Enter" || event.key === " ")
                        ) {
                          event.preventDefault();
                          activateRow(row);
                        }
                      }
                    : undefined
                }
                data-clickable={onRowClick ? true : undefined}
              >
                {columns.map((column) => (
                  <td
                    key={column.id}
                    className={column.align ? `is-${column.align}` : undefined}
                  >
                    {column.cell(row, rowIndex)}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td className="mf-table__empty" colSpan={columns.length}>
                {emptyMessage ?? messages.dataWorkbench.emptyTable}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
