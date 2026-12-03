import { renderToString } from "react-dom/server";
import {
  AgentInput,
  Backdrop,
  Button,
  DataGrid,
  PrimaryNavigation,
  ThemeProvider,
  ThinkingOrbStatus,
  Surface,
  type DataGridColumn,
} from "./index";

interface Row {
  id: string;
  name: string;
}

const columns: Array<DataGridColumn<Row>> = [{ accessorKey: "name", header: "名称" }];

describe("server rendering", () => {
  it("renders representative core, AI and data surfaces without browser globals", () => {
    const html = renderToString(
      <ThemeProvider locale="zh-CN" initialMode="light">
        <Button>保存</Button>
        <AgentInput
          models={[{ value: "gpt-5", label: "GPT-5" }]}
          onSubmit={() => undefined}
        />
        <DataGrid
          data={[{ id: "1", name: "运行记录" }]}
          columns={columns}
          aria-label="运行记录"
        />
        <ThinkingOrbStatus state="searching" elapsed="2 秒" />
        <div style={{ position: "relative" }}>
          <Backdrop preset="ambient" motion="drift" />
          <Surface preset="glass">运行摘要</Surface>
        </div>
        <PrimaryNavigation
          activeId="workspace"
          items={[
            { id: "workspace", label: "工作区", icon: <span>W</span> },
            { id: "data", label: "数据", icon: <span>D</span> },
          ]}
        />
      </ThemeProvider>,
    );

    expect(html).toContain("保存");
    expect(html).toContain("运行记录");
    expect(html).toContain("正在搜索");
    expect(html).toContain("运行摘要");
    expect(html).toContain('data-preset="ambient"');
    expect(html).toContain('data-motion="drift"');
    expect(html).toContain('aria-label="一级导航"');
    expect(html).toContain('lang="zh-CN"');
  });
});
