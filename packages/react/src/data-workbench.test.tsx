import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  BulkActionBar,
  ColumnSettings,
  FilterBuilder,
  List,
  SavedViews,
  Table,
  ThemeProvider,
  Timeline,
  TreeView,
} from "./index";

const fields = [
  {
    id: "status",
    label: "状态",
    type: "select" as const,
    options: [
      { value: "running", label: "运行中" },
      { value: "failed", label: "失败" },
    ],
  },
  { id: "owner", label: "负责人", type: "text" as const },
];

describe("data workbench", () => {
  it("builds filter conditions and updates match mode", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ThemeProvider>
        <FilterBuilder
          fields={fields}
          onValueChange={onValueChange}
          defaultValue={[
            { id: "f1", field: "status", operator: "equals", value: "failed" },
          ]}
        />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: "满足任一" }));
    expect(screen.getByRole("button", { name: "满足任一" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "添加条件" }));
    expect(screen.getAllByRole("button", { name: "删除条件" })).toHaveLength(2);
    expect(onValueChange).toHaveBeenCalled();
  });

  it("updates column visibility and ordering controls", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ThemeProvider>
        <ColumnSettings
          columns={[
            { id: "name", label: "名称", hideable: false, width: 180 },
            { id: "status", label: "状态", width: 120 },
          ]}
          onValueChange={onValueChange}
        />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("checkbox", { name: "隐藏状态列" }));
    expect(onValueChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ hidden: ["status"] }),
    );
    expect(screen.getByRole("button", { name: "上移: 名称" })).toBeDisabled();
    expect(screen.getByRole("spinbutton", { name: /状态 · 列宽/ })).toHaveValue(120);
  });

  it("selects saved views and exposes bulk actions", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onClear = vi.fn();
    render(
      <ThemeProvider>
        <SavedViews
          views={[
            { id: "failures", name: "失败运行", shared: true },
            { id: "mine", name: "我的视图" },
          ]}
          activeId="failures"
          onSelect={onSelect}
        />
        <BulkActionBar
          selectedCount={3}
          onClear={onClear}
          actions={<button type="button">归档</button>}
        />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: /我的视图/ }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "mine" }));
    expect(screen.getByRole("region", { name: "已选择 3 行" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "清除选择" }));
    expect(onClear).toHaveBeenCalledOnce();
  });

  it("expands and selects tree nodes", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <ThemeProvider>
        <TreeView
          nodes={[
            {
              id: "platform",
              label: "平台",
              children: [
                { id: "runtime", label: "运行时" },
                { id: "storage", label: "存储" },
              ],
            },
          ]}
          defaultExpanded={["platform"]}
          onSelect={onSelect}
        />
      </ThemeProvider>,
    );

    expect(screen.getByRole("tree", { name: "树形视图" })).toBeInTheDocument();
    await user.click(screen.getByRole("treeitem", { name: /运行时/ }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "runtime" }));
  });

  it("renders lists, timelines and semantic tables", () => {
    render(
      <ThemeProvider>
        <List
          items={[{ id: "one", title: "策略复核", description: "负责人：平台团队" }]}
        />
        <Timeline
          items={[
            {
              id: "created",
              title: "创建运行",
              description: "等待执行",
              timestamp: "10:24",
            },
          ]}
        />
        <Table
          caption="智能体运行"
          data={[{ id: "r1", name: "策略复核", status: "运行中" }]}
          getRowKey={(row) => row.id}
          columns={[
            { id: "name", header: "名称", cell: (row) => row.name },
            { id: "status", header: "状态", cell: (row) => row.status },
          ]}
        />
      </ThemeProvider>,
    );

    expect(screen.getAllByText("策略复核")).toHaveLength(2);
    expect(screen.getByRole("table", { name: "智能体运行" })).toBeInTheDocument();
    expect(screen.getByRole("row", { name: /策略复核 运行中/ })).toBeInTheDocument();
  });

  it("supports keyboard activation for clickable table rows", async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    render(
      <ThemeProvider>
        <Table
          data={[{ id: "r1", name: "策略复核" }]}
          getRowKey={(row) => row.id}
          onRowClick={onRowClick}
          getRowAriaLabel={(row) => `查看 ${row.name}`}
          columns={[{ id: "name", header: "名称", cell: (row) => row.name }]}
        />
      </ThemeProvider>,
    );

    const row = screen.getByRole("row", { name: "查看 策略复核" });
    row.focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onRowClick).toHaveBeenCalledTimes(2);
    expect(onRowClick).toHaveBeenCalledWith(
      expect.objectContaining({ id: "r1", name: "策略复核" }),
    );
  });
});
