import { useState } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ColumnDef } from "@tanstack/react-table";
import { DataGrid, ThemeProvider, type DataGridState } from "./index";

interface AgentRun {
  id: string;
  name: string;
  owner: string;
  status: string;
  latency: string;
}

const runs: AgentRun[] = [
  { id: "run-1", name: "Alpha", owner: "Platform", status: "Running", latency: "1.2s" },
  { id: "run-2", name: "Beta", owner: "Security", status: "Complete", latency: "0.8s" },
  { id: "run-3", name: "Gamma", owner: "Design", status: "Failed", latency: "3.4s" },
  { id: "run-4", name: "Delta", owner: "Platform", status: "Complete", latency: "1.0s" },
  {
    id: "run-5",
    name: "Epsilon",
    owner: "Operations",
    status: "Running",
    latency: "2.1s",
  },
];

const columns: Array<ColumnDef<AgentRun, unknown>> = [
  {
    accessorKey: "name",
    header: "Name",
    meta: { mobilePriority: 1 },
    cell: ({ row }) => row.original.name,
  },
  {
    accessorKey: "owner",
    header: "Owner",
    meta: { mobilePriority: 2 },
    cell: ({ row }) => row.original.owner,
  },
  {
    accessorKey: "status",
    header: "Status",
    meta: { mobilePriority: 3 },
    cell: ({ row }) => row.original.status,
  },
  {
    accessorKey: "latency",
    header: "Latency",
    meta: { mobilePriority: 4 },
    cell: ({ row }) => row.original.latency,
  },
];

describe("DataGrid", () => {
  it("searches, sorts and selects rows", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <ThemeProvider>
        <DataGrid
          data={runs}
          columns={columns}
          getRowId={(row) => row.id}
          onRowSelectionChange={onSelectionChange}
          pageSize={3}
          ariaLabel="Agent runs"
        />
      </ThemeProvider>,
    );

    expect(screen.getByRole("grid")).toBeInTheDocument();
    await user.type(screen.getByRole("searchbox", { name: "搜索行" }), "Beta");
    expect(screen.getByText("Beta")).toBeInTheDocument();
    expect(screen.queryByText("Alpha")).not.toBeInTheDocument();

    await user.clear(screen.getByRole("searchbox", { name: "搜索行" }));
    await user.click(screen.getByRole("button", { name: "Name" }));
    expect(screen.getAllByRole("row")[1]).toHaveTextContent("Alpha");

    await user.click(screen.getByRole("checkbox", { name: "选择第 1 行" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith([runs[0]]);
  });

  it("renders compact cards and opens row details on narrow screens", async () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("max-width"),
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }));

    try {
      render(
        <ThemeProvider>
          <DataGrid
            data={runs.slice(0, 2)}
            columns={columns}
            getRowId={(row) => row.id}
            rowDetailTitle={(row) => row.name}
          />
        </ThemeProvider>,
      );

      await waitFor(() => expect(screen.getByRole("list")).toBeInTheDocument());
      const card = screen.getAllByRole("listitem")[0];
      await userEvent.setup().click(within(card).getByRole("button", { name: "Alpha" }));
      expect(screen.getByRole("dialog", { name: "Alpha" })).toBeInTheDocument();
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it("supports controlled state and manual server pagination", async () => {
    const user = userEvent.setup();

    function ControlledServerGrid() {
      const [state, setState] = useState<DataGridState>({
        sorting: [],
        columnFilters: [],
        globalFilter: "",
        columnVisibility: {},
        rowSelection: {},
        columnPinning: { left: [], right: [] },
        pagination: { pageIndex: 0, pageSize: 10 },
        grouping: [],
        expanded: {},
      });

      return (
        <ThemeProvider>
          <output data-testid="grid-state">
            {state.pagination.pageIndex}:{state.globalFilter}:{state.sorting[0]?.id ?? ""}
          </output>
          <DataGrid
            data={runs.slice(0, 2)}
            columns={columns}
            getRowId={(row) => row.id}
            state={state}
            onStateChange={setState}
            rowCount={25}
            manualPagination
            manualFiltering
            manualSorting
            enableRowSelection={false}
            ariaLabel="Server runs"
          />
        </ThemeProvider>
      );
    }

    render(<ControlledServerGrid />);

    const grid = screen.getByRole("grid", { name: "Server runs" });
    expect(grid).toHaveAttribute("aria-rowcount", "26");
    expect(screen.getByRole("button", { name: "下一页" })).toBeInTheDocument();
    expect(screen.getByTestId("grid-state")).toHaveTextContent("0::");

    await user.click(screen.getByRole("button", { name: "下一页" }));
    expect(screen.getByTestId("grid-state")).toHaveTextContent("1::");

    await user.click(screen.getByRole("button", { name: "Name" }));
    expect(screen.getByTestId("grid-state")).toHaveTextContent("1::name");

    await user.type(screen.getByRole("searchbox", { name: "搜索行" }), "Beta");
    expect(screen.getByTestId("grid-state")).toHaveTextContent("0:Beta:name");
  });

  it("groups rows from the column menu and expands groups", async () => {
    const user = userEvent.setup();
    const onStateChange = vi.fn();
    render(
      <ThemeProvider>
        <DataGrid
          data={runs}
          columns={columns}
          getRowId={(row) => row.id}
          onStateChange={onStateChange}
          enableRowSelection={false}
          enablePagination={false}
          ariaLabel="Grouped runs"
        />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: "配置Owner列" }));
    await user.click(screen.getByRole("menuitem", { name: "按Owner分组" }));
    expect(onStateChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ grouping: ["owner"] }),
    );
    expect(screen.queryByText("Alpha")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "展开分组 Platform" }));
    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.getByText("Delta")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "收起分组 Platform" }));
    expect(screen.queryByText("Alpha")).not.toBeInTheDocument();
  });

  it("renders grouping supplied through controlled state", () => {
    render(
      <ThemeProvider>
        <DataGrid
          data={runs}
          columns={columns}
          getRowId={(row) => row.id}
          state={{
            sorting: [],
            columnFilters: [],
            globalFilter: "",
            columnVisibility: {},
            rowSelection: {},
            columnPinning: { left: [], right: [] },
            pagination: { pageIndex: 0, pageSize: 10 },
            grouping: ["owner"],
            expanded: {},
          }}
          enableRowSelection={false}
          enablePagination={false}
          ariaLabel="Controlled grouped runs"
        />
      </ThemeProvider>,
    );

    expect(screen.getByRole("button", { name: "展开分组 Platform" })).toBeInTheDocument();
  });

  it("navigates grid cells with roving keyboard focus", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <DataGrid
          data={runs.slice(0, 2)}
          columns={columns}
          getRowId={(row) => row.id}
          enableRowSelection={false}
          enablePagination={false}
          enableSearch={false}
          enableFilters={false}
          enableColumnVisibility={false}
          enableColumnResizing={false}
          ariaLabel="Keyboard runs"
        />
      </ThemeProvider>,
    );

    const grid = screen.getByRole("grid", { name: "Keyboard runs" });
    const cells = within(grid).getAllByRole("gridcell");
    expect(cells.length).toBeGreaterThan(4);
    expect(cells[0]).toHaveAttribute("tabindex", "0");

    await user.click(cells[0]);
    expect(document.activeElement).toBe(cells[0]);

    await user.keyboard("{End}");
    expect(document.activeElement).toBe(cells[3]);

    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(cells[7]);

    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(cells[4]);

    await user.keyboard("{ArrowUp}");
    expect(document.activeElement).toBe(cells[0]);
  });
});
