import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getGroupedRowModel,
  getExpandedRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type Column,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnPinningState,
  type ExpandedState,
  type GroupingState,
  type PaginationState,
  type Row,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type Updater,
  type VisibilityState,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  EyeOff,
  Filter,
  Layers3,
  MoreHorizontal,
  Pin,
  PinOff,
  SearchX,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "./actions";
import { DescriptionItem, DescriptionList } from "./description-list";
import { EmptyState } from "./feedback";
import { Checkbox, SearchInput } from "./forms";
import { useControllableState } from "./hooks";
import { useLocale } from "./locale";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./overlays";
import { Pagination } from "./navigation";
import { cn } from "./utils";

declare module "@tanstack/react-table" {
  // The generic parameters are required by the upstream module augmentation contract.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    label?: string;
    mobilePriority?: number;
    mobileHidden?: boolean;
    align?: "left" | "center" | "right";
  }
}

export type DataGridColumn<TData> = ColumnDef<TData>;

export interface DataGridState {
  sorting: SortingState;
  columnFilters: ColumnFiltersState;
  globalFilter: string;
  columnVisibility: VisibilityState;
  rowSelection: RowSelectionState;
  columnPinning: ColumnPinningState;
  pagination: PaginationState;
  grouping: GroupingState;
  expanded: ExpandedState;
}

export interface DataGridProps<TData> {
  data: TData[];
  columns: Array<ColumnDef<TData, unknown>>;
  getRowId?: (row: TData, index: number) => string;
  pageSize?: number;
  searchPlaceholder?: string;
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  /**
   * @deprecated Use the native `aria-label` prop instead.
   */
  ariaLabel?: string;
  "aria-label"?: string;
  className?: string;
  maxHeight?: number;
  virtualized?: boolean;
  enableSearch?: boolean;
  enableFilters?: boolean;
  enableColumnVisibility?: boolean;
  enableColumnPinning?: boolean;
  enableColumnResizing?: boolean;
  enableRowSelection?: boolean;
  enablePagination?: boolean;
  enableKeyboardNavigation?: boolean;
  enableGrouping?: boolean;
  state?: Partial<DataGridState>;
  initialState?: Partial<DataGridState>;
  onStateChange?: (state: DataGridState) => void;
  manualPagination?: boolean;
  manualFiltering?: boolean;
  manualSorting?: boolean;
  rowCount?: number;
  onRowSelectionChange?: (rows: TData[]) => void;
  onRowClick?: (row: TData) => void;
  rowDetailTitle?: (row: TData) => ReactNode;
  bulkActions?: (rows: TData[]) => ReactNode;
  toolbarActions?: ReactNode;
  renderMobileCard?: (row: TData) => ReactNode;
}

function useIsCompactGrid() {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 760px)");
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return compact;
}

function columnLabel<TData>(column: Column<TData, unknown>) {
  if (column.columnDef.meta?.label) return column.columnDef.meta.label;
  if (typeof column.columnDef.header === "string") return column.columnDef.header;
  return column.id;
}

function SortIcon({ direction }: { direction: false | "asc" | "desc" }) {
  if (direction === "asc") return <ArrowUp size={12} aria-hidden="true" />;
  if (direction === "desc") return <ArrowDown size={12} aria-hidden="true" />;
  return <ArrowUpDown size={12} aria-hidden="true" />;
}

function ColumnMenu<TData>({
  column,
  enablePinning,
  enableVisibility,
  enableGrouping,
}: {
  column: Column<TData, unknown>;
  enablePinning: boolean;
  enableVisibility: boolean;
  enableGrouping: boolean;
}) {
  const { messages } = useLocale();
  const pinned = column.getIsPinned();
  const grouped = column.getIsGrouped();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="mf-data-grid__column-menu-trigger"
          aria-label={messages.dataGrid.configureColumn(columnLabel(column))}
        >
          <MoreHorizontal size={13} aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{columnLabel(column)}</DropdownMenuLabel>
        {enablePinning ? (
          <>
            <DropdownMenuItem
              disabled={pinned === "left"}
              onSelect={() => column.pin("left")}
            >
              <Pin size={12} aria-hidden="true" /> {messages.dataGrid.pinLeft}
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={pinned === "right"}
              onSelect={() => column.pin("right")}
            >
              <Pin size={12} aria-hidden="true" /> {messages.dataGrid.pinRight}
            </DropdownMenuItem>
            <DropdownMenuItem disabled={!pinned} onSelect={() => column.pin(false)}>
              <PinOff size={12} aria-hidden="true" /> {messages.dataGrid.unpin}
            </DropdownMenuItem>
          </>
        ) : null}
        {enableVisibility && column.getCanHide() ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => column.toggleVisibility(false)}>
              <EyeOff size={12} aria-hidden="true" /> {messages.dataGrid.hideColumn}
            </DropdownMenuItem>
          </>
        ) : null}
        {enableGrouping && column.getCanGroup() ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => column.toggleGrouping()}>
              <Layers3 size={12} aria-hidden="true" />
              {grouped
                ? messages.dataGrid.ungroup(columnLabel(column))
                : messages.dataGrid.groupBy(columnLabel(column))}
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function applyUpdater<T>(updater: Updater<T>, previous: T): T {
  return typeof updater === "function" ? (updater as (value: T) => T)(previous) : updater;
}

function createDataGridState(
  pageSize: number,
  state?: Partial<DataGridState>,
): DataGridState {
  return {
    sorting: state?.sorting ?? [],
    columnFilters: state?.columnFilters ?? [],
    globalFilter: state?.globalFilter ?? "",
    columnVisibility: state?.columnVisibility ?? {},
    rowSelection: state?.rowSelection ?? {},
    columnPinning: { left: [], right: [], ...state?.columnPinning },
    pagination: { pageIndex: 0, pageSize, ...state?.pagination },
    grouping: state?.grouping ?? [],
    expanded: state?.expanded ?? {},
  };
}

export function DataGrid<TData>({
  data,
  columns,
  getRowId,
  pageSize = 10,
  searchPlaceholder,
  emptyTitle,
  emptyDescription,
  ariaLabel,
  "aria-label": nativeAriaLabel,
  className,
  maxHeight = 560,
  virtualized = false,
  enableSearch = true,
  enableFilters = true,
  enableColumnVisibility = true,
  enableColumnPinning = true,
  enableColumnResizing = true,
  enableRowSelection = true,
  enablePagination = true,
  enableKeyboardNavigation = true,
  enableGrouping = true,
  state,
  initialState,
  onStateChange,
  manualPagination = false,
  manualFiltering = false,
  manualSorting = false,
  rowCount,
  onRowSelectionChange,
  onRowClick,
  rowDetailTitle,
  bulkActions,
  toolbarActions,
  renderMobileCard,
}: DataGridProps<TData>) {
  const { messages } = useLocale();
  const resolvedSearchPlaceholder = searchPlaceholder ?? messages.dataGrid.searchRows;
  const resolvedEmptyTitle = emptyTitle ?? messages.dataGrid.noResults;
  const resolvedEmptyDescription =
    emptyDescription ?? messages.dataGrid.noResultsDescription;
  const resolvedAriaLabel = nativeAriaLabel ?? ariaLabel ?? messages.dataGrid.dataTable;
  const scrollRef = useRef<HTMLDivElement>(null);
  const isCompact = useIsCompactGrid();
  const [tableState, setTableState] = useControllableState<DataGridState>({
    value: state ? createDataGridState(pageSize, state) : undefined,
    defaultValue: createDataGridState(pageSize, initialState),
    onChange: onStateChange,
  });
  const { columnFilters, globalFilter, rowSelection, pagination } = tableState;
  const [activeCell, setActiveCell] = useState({
    row: 0,
    column: enableRowSelection ? 1 : 0,
  });
  const [detailRow, setDetailRow] = useState<TData | null>(null);
  const updateTableState = useCallback(
    (updater: Updater<DataGridState>) => {
      setTableState((current) => applyUpdater(updater, current));
    },
    [setTableState],
  );

  const tableColumns = useMemo<Array<ColumnDef<TData, unknown>>>(() => {
    if (!enableRowSelection) return columns;
    const selectionColumn: ColumnDef<TData, unknown> = {
      id: "mf-select",
      size: 42,
      enableSorting: false,
      enableHiding: false,
      enableResizing: false,
      header: ({ table }) => (
        <Checkbox
          aria-label={messages.dataGrid.selectAllRows}
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : false
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(Boolean(value))}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          aria-label={messages.dataGrid.selectRow(row.index + 1)}
          checked={row.getIsSelected()}
          disabled={!row.getCanSelect()}
          onCheckedChange={(value) => row.toggleSelected(Boolean(value))}
        />
      ),
      meta: { label: messages.dataGrid.select, mobilePriority: 0 },
    };
    return [selectionColumn, ...columns];
  }, [columns, enableRowSelection, messages]);

  const table = useReactTable({
    data,
    columns: tableColumns,
    state: tableState,
    enableGrouping,
    enableRowSelection,
    manualPagination,
    manualFiltering,
    manualSorting,
    columnResizeMode: "onChange",
    getRowId: getRowId ? (row, index) => getRowId(row, index) : undefined,
    onSortingChange: (updater) =>
      updateTableState((current) => ({
        ...current,
        sorting: applyUpdater(updater, current.sorting),
      })),
    onColumnFiltersChange: (updater) =>
      updateTableState((current) => ({
        ...current,
        columnFilters: applyUpdater(updater, current.columnFilters),
      })),
    onGlobalFilterChange: (updater) =>
      updateTableState((current) => ({
        ...current,
        globalFilter: applyUpdater(updater, current.globalFilter),
      })),
    onColumnVisibilityChange: (updater) =>
      updateTableState((current) => ({
        ...current,
        columnVisibility: applyUpdater(updater, current.columnVisibility),
      })),
    onRowSelectionChange: (updater) =>
      updateTableState((current) => ({
        ...current,
        rowSelection: applyUpdater(updater, current.rowSelection),
      })),
    onColumnPinningChange: (updater) =>
      updateTableState((current) => ({
        ...current,
        columnPinning: applyUpdater(updater, current.columnPinning),
      })),
    onGroupingChange: (updater) =>
      updateTableState((current) => ({
        ...current,
        grouping: applyUpdater(updater, current.grouping),
        expanded: {},
      })),
    onExpandedChange: (updater) =>
      updateTableState((current) => ({
        ...current,
        expanded: applyUpdater(updater, current.expanded),
      })),
    onPaginationChange: (updater) =>
      updateTableState((current) => ({
        ...current,
        pagination: applyUpdater(updater, current.pagination),
      })),
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: manualFiltering ? undefined : getFilteredRowModel(),
    getSortedRowModel: manualSorting ? undefined : getSortedRowModel(),
    getGroupedRowModel: enableGrouping ? getGroupedRowModel() : undefined,
    getExpandedRowModel: enableGrouping ? getExpandedRowModel() : undefined,
    getPaginationRowModel: manualPagination ? undefined : getPaginationRowModel(),
    pageCount:
      manualPagination && rowCount !== undefined
        ? Math.max(1, Math.ceil(rowCount / Math.max(1, pagination.pageSize)))
        : undefined,
    autoResetPageIndex: false,
    autoResetExpanded: false,
    groupedColumnMode: false,
  });

  const rows = table.getRowModel().rows;
  const selectedRows = table.getSelectedRowModel().rows;
  const filterableColumns = table
    .getAllLeafColumns()
    .filter((column) => column.id !== "mf-select" && column.getCanFilter());
  const activeFilterCount = columnFilters.filter(
    ({ value }) => value !== "" && value != null,
  ).length;
  const paginationState = table.getState().pagination;
  const resolvedRowCount = manualPagination
    ? Math.max(0, rowCount ?? data.length)
    : table.getFilteredRowModel().rows.length;
  const pageCount = manualPagination
    ? Math.max(1, Math.ceil(resolvedRowCount / Math.max(1, paginationState.pageSize)))
    : table.getPageCount();

  const rowVirtualizer = useVirtualizer({
    count: virtualized ? rows.length : 0,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 44,
    overscan: 8,
  });

  const updateSelection = useCallback(
    (updater: RowSelectionState) => {
      updateTableState((current) => ({ ...current, rowSelection: updater }));
    },
    [updateTableState],
  );

  useEffect(() => {
    onRowSelectionChange?.(table.getSelectedRowModel().rows.map((row) => row.original));
    // The callback is intentionally tied to rowSelection; table is derived state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onRowSelectionChange, rowSelection]);

  useEffect(() => {
    updateTableState((current) => ({
      ...current,
      pagination:
        current.pagination.pageIndex === 0
          ? current.pagination
          : { ...current.pagination, pageIndex: 0 },
    }));
  }, [globalFilter, columnFilters, updateTableState]);

  const visibleColumns = table.getVisibleLeafColumns();
  const firstNavigableColumn = visibleColumns[0]?.id === "mf-select" ? 1 : 0;
  useEffect(() => {
    setActiveCell((current) => {
      const row = Math.max(0, Math.min(current.row, rows.length - 1));
      const column = Math.max(
        firstNavigableColumn,
        Math.min(current.column, visibleColumns.length - 1),
      );
      return current.row === row && current.column === column ? current : { row, column };
    });
  }, [firstNavigableColumn, rows.length, visibleColumns.length]);
  const mobileColumns = visibleColumns
    .filter((column) => column.id !== "mf-select" && !column.columnDef.meta?.mobileHidden)
    .sort(
      (a, b) =>
        (a.columnDef.meta?.mobilePriority ?? 100) -
        (b.columnDef.meta?.mobilePriority ?? 100),
    )
    .slice(0, 3);

  const openDetail = (row: TData) => {
    if (onRowClick) onRowClick(row);
    else setDetailRow(row);
  };

  const focusGridCell = (rowIndex: number, columnIndex: number) => {
    const target = scrollRef.current?.querySelector<HTMLElement>(
      `[data-grid-row="${rowIndex}"][data-grid-column="${columnIndex}"]`,
    );
    if (!target) return;
    setActiveCell({ row: rowIndex, column: columnIndex });
    target.focus();
  };

  const handleGridCellKeyDown = (
    event: ReactKeyboardEvent<HTMLTableCellElement>,
    rowIndex: number,
    columnIndex: number,
  ) => {
    if (event.target !== event.currentTarget) return;
    const lastRow = rows.length - 1;
    const lastColumn = visibleColumns.length - 1;
    const firstColumn = visibleColumns[0]?.id === "mf-select" ? 1 : 0;
    let nextRow = rowIndex;
    let nextColumn = columnIndex;

    switch (event.key) {
      case "ArrowRight":
        nextColumn = Math.min(lastColumn, columnIndex + 1);
        break;
      case "ArrowLeft":
        nextColumn = Math.max(firstColumn, columnIndex - 1);
        break;
      case "ArrowDown":
        nextRow = Math.min(lastRow, rowIndex + 1);
        break;
      case "ArrowUp":
        nextRow = Math.max(0, rowIndex - 1);
        break;
      case "Home":
        nextColumn = firstColumn;
        if (event.ctrlKey || event.metaKey) nextRow = 0;
        break;
      case "End":
        nextColumn = lastColumn;
        if (event.ctrlKey || event.metaKey) nextRow = lastRow;
        break;
      case "Enter":
        event.preventDefault();
        if (rows[rowIndex]) openDetail(rows[rowIndex].original);
        return;
      default:
        return;
    }

    event.preventDefault();
    focusGridCell(nextRow, nextColumn);
  };

  function renderCell(row: Row<TData>, rowIndex: number, columnId?: string) {
    const cells = columnId
      ? row.getVisibleCells().filter((cell) => cell.column.id === columnId)
      : row.getVisibleCells();
    return cells.map((cell, columnIndex) => {
      const pinned = cell.column.getIsPinned();
      const navigable = columnIndex >= (visibleColumns[0]?.id === "mf-select" ? 1 : 0);
      const isActive = activeCell.row === rowIndex && activeCell.column === columnIndex;
      return (
        <td
          key={cell.id}
          role="gridcell"
          aria-colindex={columnIndex + 1}
          tabIndex={
            enableKeyboardNavigation && navigable ? (isActive ? 0 : -1) : undefined
          }
          data-grid-row={rowIndex}
          data-grid-column={columnIndex}
          className={cn(
            "mf-data-grid__cell",
            `is-${cell.column.columnDef.meta?.align ?? "left"}`,
            pinned && "is-pinned",
          )}
          onFocus={() => setActiveCell({ row: rowIndex, column: columnIndex })}
          onKeyDown={
            enableKeyboardNavigation
              ? (event) => handleGridCellKeyDown(event, rowIndex, columnIndex)
              : undefined
          }
          style={{
            width: cell.column.getSize(),
            left: pinned === "left" ? cell.column.getStart("left") : undefined,
            right: pinned === "right" ? cell.column.getAfter("right") : undefined,
          }}
        >
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </td>
      );
    });
  }

  function renderGroupRow(row: Row<TData>, rowIndex: number, style?: CSSProperties) {
    const groupingColumn = row.groupingColumnId
      ? visibleColumns.find((column) => column.id === row.groupingColumnId)
      : undefined;
    const groupingValue = row.groupingColumnId
      ? row.getGroupingValue(row.groupingColumnId)
      : undefined;
    const label =
      groupingColumn && groupingValue != null
        ? String(groupingValue)
        : columnLabel(groupingColumn ?? visibleColumns[0]);
    return (
      <tr
        key={row.id}
        role="row"
        aria-rowindex={rowIndex + 2}
        className="mf-data-grid__row mf-data-grid__row--group"
        data-grouped="true"
        style={style}
      >
        <td
          role="gridcell"
          aria-colindex={1}
          colSpan={visibleColumns.length}
          className="mf-data-grid__group-cell"
          data-depth={row.depth}
          style={{ "--mf-group-depth": `${row.depth * 16}px` } as CSSProperties}
        >
          <button
            type="button"
            className="mf-data-grid__group-toggle"
            aria-expanded={row.getIsExpanded()}
            aria-label={
              row.getIsExpanded()
                ? messages.dataGrid.collapseGroup(label)
                : messages.dataGrid.expandGroup(label)
            }
            onClick={row.getToggleExpandedHandler()}
          >
            <ChevronDown size={13} aria-hidden="true" />
            <span>{groupingColumn ? columnLabel(groupingColumn) : label}</span>
            <strong>{label}</strong>
            <span>{messages.dataGrid.groupCount(row.subRows.length)}</span>
          </button>
        </td>
      </tr>
    );
  }

  return (
    <section className={cn("mf-data-grid", className)} aria-label={resolvedAriaLabel}>
      {(enableSearch || enableFilters || enableColumnVisibility || toolbarActions) && (
        <div className="mf-data-grid__toolbar">
          <div className="mf-data-grid__toolbar-main">
            {enableSearch ? (
              <SearchInput
                className="mf-data-grid__search"
                value={globalFilter}
                onValueChange={(value) =>
                  updateTableState((current) => ({ ...current, globalFilter: value }))
                }
                placeholder={resolvedSearchPlaceholder}
                aria-label={resolvedSearchPlaceholder}
              />
            ) : null}
            {enableFilters ? (
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="secondary" leadingIcon={<Filter aria-hidden="true" />}>
                    {messages.dataGrid.filters}
                    {activeFilterCount ? (
                      <span className="mf-data-grid__badge">{activeFilterCount}</span>
                    ) : null}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="mf-data-grid__filters" align="start">
                  <div className="mf-data-grid__filters-heading">
                    <strong>{messages.dataGrid.filterRows}</strong>
                    {columnFilters.length ? (
                      <button
                        type="button"
                        onClick={() =>
                          updateTableState((current) => ({
                            ...current,
                            columnFilters: [],
                          }))
                        }
                      >
                        {messages.dataGrid.resetFilters}
                      </button>
                    ) : null}
                  </div>
                  <div className="mf-data-grid__filter-fields">
                    {filterableColumns.map((column) => (
                      <label key={column.id}>
                        <span>{columnLabel(column)}</span>
                        <SearchInput
                          value={(column.getFilterValue() as string | undefined) ?? ""}
                          onValueChange={(value) =>
                            column.setFilterValue(value.trim() ? value : undefined)
                          }
                          placeholder={messages.dataGrid.filterColumn(
                            columnLabel(column),
                          )}
                          aria-label={messages.dataGrid.filterBy(columnLabel(column))}
                        />
                      </label>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            ) : null}
          </div>
          <div className="mf-data-grid__toolbar-actions">
            {toolbarActions}
            {enableColumnVisibility ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="secondary"
                    leadingIcon={<SlidersHorizontal aria-hidden="true" />}
                  >
                    {messages.dataGrid.columns}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>
                    {messages.dataGrid.visibleColumns}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {table
                    .getAllLeafColumns()
                    .filter((column) => column.id !== "mf-select" && column.getCanHide())
                    .map((column) => (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        checked={column.getIsVisible()}
                        onSelect={(event) => event.preventDefault()}
                        onCheckedChange={(checked) =>
                          column.toggleVisibility(Boolean(checked))
                        }
                      >
                        {columnLabel(column)}
                      </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </div>
        </div>
      )}

      {selectedRows.length ? (
        <div className="mf-data-grid__bulk">
          <span>{messages.common.selectedCount(selectedRows.length)}</span>
          {bulkActions?.(selectedRows.map((row) => row.original))}
          <button type="button" onClick={() => updateSelection({})}>
            {messages.dataGrid.clearSelection}
          </button>
        </div>
      ) : null}

      {isCompact ? (
        <div className="mf-data-grid__cards" role="list">
          {rows.length ? (
            rows.map((row) => {
              if (row.getIsGrouped()) {
                const groupingColumn = row.groupingColumnId
                  ? visibleColumns.find((column) => column.id === row.groupingColumnId)
                  : undefined;
                const groupingValue = row.groupingColumnId
                  ? row.getGroupingValue(row.groupingColumnId)
                  : undefined;
                const label =
                  groupingValue != null
                    ? String(groupingValue)
                    : (row.groupingColumnId ?? messages.dataGrid.dataTable);
                return (
                  <article
                    className="mf-data-grid__card mf-data-grid__card--group"
                    role="listitem"
                    key={row.id}
                  >
                    <button
                      type="button"
                      className="mf-data-grid__card-open"
                      aria-expanded={row.getIsExpanded()}
                      aria-label={
                        row.getIsExpanded()
                          ? messages.dataGrid.collapseGroup(label)
                          : messages.dataGrid.expandGroup(label)
                      }
                      onClick={row.getToggleExpandedHandler()}
                    >
                      <span>
                        <strong>
                          {groupingColumn ? columnLabel(groupingColumn) : label}
                        </strong>
                        <small>{label}</small>
                      </span>
                      <span>{messages.dataGrid.groupCount(row.subRows.length)}</span>
                      <ChevronDown size={13} aria-hidden="true" />
                    </button>
                  </article>
                );
              }
              const firstCell = row
                .getVisibleCells()
                .find((cell) => cell.column.id === mobileColumns[0]?.id);
              return (
                <article className="mf-data-grid__card" role="listitem" key={row.id}>
                  <div className="mf-data-grid__card-head">
                    {enableRowSelection ? (
                      <Checkbox
                        aria-label={messages.dataGrid.selectRow(row.index + 1)}
                        checked={row.getIsSelected()}
                        onCheckedChange={(value) => row.toggleSelected(Boolean(value))}
                      />
                    ) : null}
                    <button
                      type="button"
                      className="mf-data-grid__card-open"
                      onClick={() => openDetail(row.original)}
                    >
                      {renderMobileCard
                        ? renderMobileCard(row.original)
                        : firstCell
                          ? flexRender(
                              firstCell.column.columnDef.cell,
                              firstCell.getContext(),
                            )
                          : messages.dataGrid.openRow}
                      <ChevronDown size={13} aria-hidden="true" />
                    </button>
                  </div>
                  <dl className="mf-data-grid__card-fields">
                    {mobileColumns.slice(1).map((column) => {
                      const cell = row
                        .getVisibleCells()
                        .find((item) => item.column.id === column.id);
                      if (!cell) return null;
                      return (
                        <div key={column.id}>
                          <dt>{columnLabel(column)}</dt>
                          <dd>{flexRender(column.columnDef.cell, cell.getContext())}</dd>
                        </div>
                      );
                    })}
                  </dl>
                </article>
              );
            })
          ) : (
            <EmptyState
              icon={<SearchX size={18} aria-hidden="true" />}
              title={resolvedEmptyTitle}
              description={resolvedEmptyDescription}
            />
          )}
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="mf-data-grid__scroll"
          style={{ maxHeight: virtualized ? maxHeight : undefined }}
        >
          <table
            className="mf-data-grid__table"
            role="grid"
            aria-label={resolvedAriaLabel}
            aria-rowcount={manualPagination ? resolvedRowCount + 1 : undefined}
            aria-colcount={visibleColumns.length}
            style={{ width: table.getTotalSize(), minWidth: "100%" }}
          >
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} role="row" aria-rowindex={1}>
                  {headerGroup.headers.map((header, columnIndex) => {
                    const pinned = header.column.getIsPinned();
                    const sorted = header.column.getIsSorted();
                    return (
                      <th
                        key={header.id}
                        role="columnheader"
                        aria-colindex={columnIndex + 1}
                        aria-sort={
                          sorted === "asc"
                            ? "ascending"
                            : sorted === "desc"
                              ? "descending"
                              : undefined
                        }
                        className={cn("mf-data-grid__header-cell", pinned && "is-pinned")}
                        style={{
                          width: header.getSize(),
                          left:
                            pinned === "left"
                              ? header.column.getStart("left")
                              : undefined,
                          right:
                            pinned === "right"
                              ? header.column.getAfter("right")
                              : undefined,
                        }}
                      >
                        {header.isPlaceholder ? null : (
                          <div className="mf-data-grid__header-content">
                            {header.column.getCanSort() ? (
                              <button
                                type="button"
                                className="mf-data-grid__sort"
                                onClick={header.column.getToggleSortingHandler()}
                              >
                                <span>
                                  {flexRender(
                                    header.column.columnDef.header,
                                    header.getContext(),
                                  )}
                                </span>
                                <SortIcon direction={sorted} />
                              </button>
                            ) : (
                              <span>
                                {flexRender(
                                  header.column.columnDef.header,
                                  header.getContext(),
                                )}
                              </span>
                            )}
                            {header.column.id !== "mf-select" ? (
                              <ColumnMenu
                                column={header.column}
                                enablePinning={enableColumnPinning}
                                enableVisibility={enableColumnVisibility}
                                enableGrouping={enableGrouping}
                              />
                            ) : null}
                            {enableColumnResizing && header.column.getCanResize() ? (
                              <button
                                type="button"
                                className="mf-data-grid__resize"
                                aria-label={messages.dataGrid.resizeColumn(
                                  columnLabel(header.column),
                                )}
                                onDoubleClick={() => header.column.resetSize()}
                                onMouseDown={header.getResizeHandler()}
                                onTouchStart={header.getResizeHandler()}
                              />
                            ) : null}
                          </div>
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody
              style={
                virtualized
                  ? {
                      height: `${rowVirtualizer.getTotalSize()}px`,
                      position: "relative",
                      display: "block",
                    }
                  : undefined
              }
            >
              {rows.length ? (
                (virtualized
                  ? rowVirtualizer.getVirtualItems()
                  : rows.map((_, index) => ({ index }))
                ).map((virtualRow) => {
                  const row = rows[virtualRow.index];
                  if (!row) return null;
                  const virtualStyle =
                    "start" in virtualRow
                      ? {
                          position: "absolute" as const,
                          top: 0,
                          left: 0,
                          width: "100%",
                          transform: `translateY(${virtualRow.start}px)`,
                          display: "table",
                          tableLayout: "fixed" as const,
                        }
                      : undefined;
                  if (row.getIsGrouped()) {
                    return renderGroupRow(row, virtualRow.index, virtualStyle);
                  }
                  return (
                    <tr
                      key={row.id}
                      role="row"
                      aria-rowindex={virtualRow.index + 2}
                      className={cn(
                        "mf-data-grid__row",
                        row.getIsSelected() && "is-selected",
                      )}
                      data-state={row.getIsSelected() ? "selected" : undefined}
                      style={virtualStyle}
                    >
                      {renderCell(row, virtualRow.index)}
                    </tr>
                  );
                })
              ) : (
                <tr role="row">
                  <td
                    colSpan={visibleColumns.length}
                    className="mf-data-grid__empty-cell"
                  >
                    <EmptyState
                      icon={<SearchX size={18} aria-hidden="true" />}
                      title={resolvedEmptyTitle}
                      description={resolvedEmptyDescription}
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {enablePagination && rows.length ? (
        <div className="mf-data-grid__footer">
          <span>
            {messages.dataGrid.rowRange(
              paginationState.pageIndex * paginationState.pageSize + 1,
              Math.min(
                (paginationState.pageIndex + 1) * paginationState.pageSize,
                resolvedRowCount,
              ),
              resolvedRowCount,
            )}
          </span>
          <Pagination
            page={paginationState.pageIndex + 1}
            pageCount={Math.max(1, pageCount)}
            onPageChange={(page) => table.setPageIndex(page - 1)}
          />
        </div>
      ) : null}

      <Drawer
        open={Boolean(detailRow)}
        onOpenChange={(open) => !open && setDetailRow(null)}
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>
              {detailRow && rowDetailTitle
                ? rowDetailTitle(detailRow)
                : messages.dataGrid.rowDetails}
            </DrawerTitle>
            <DrawerDescription>
              {messages.dataGrid.rowDetailsDescription}
            </DrawerDescription>
          </DrawerHeader>
          {detailRow ? (
            <DescriptionList className="mf-data-grid__detail-list">
              {table
                .getAllLeafColumns()
                .filter((column) => column.id !== "mf-select" && column.getIsVisible())
                .map((column) => {
                  const row = table
                    .getRowModel()
                    .rows.find((item) => item.original === detailRow);
                  const cell = row
                    ?.getVisibleCells()
                    .find((item) => item.column.id === column.id);
                  return (
                    <DescriptionItem key={column.id} label={columnLabel(column)}>
                      {cell ? flexRender(column.columnDef.cell, cell.getContext()) : "—"}
                    </DescriptionItem>
                  );
                })}
            </DescriptionList>
          ) : null}
        </DrawerContent>
      </Drawer>
    </section>
  );
}
