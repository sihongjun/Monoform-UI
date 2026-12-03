import { render, screen } from "@testing-library/react";
import {
  Badge,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Input,
  Field,
  SegmentedControl,
  Select,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
  ThemeProvider,
} from "./index";

describe("control size API", () => {
  it("applies explicit sizes to controls and labels", () => {
    render(
      <ThemeProvider initialDensity="compact">
        <Input aria-label="小输入" size="sm" />
        <Select
          aria-label="大选择器"
          size="lg"
          options={[{ value: "one", label: "One" }]}
        />
        <Select
          aria-label="筛选选择器"
          width="auto"
          options={[{ value: "one", label: "One" }]}
        />
        <Select aria-label="默认筛选选择器" options={[{ value: "one", label: "One" }]} />
        <Field label="表单选择器">
          <Select aria-label="表单选择器" options={[{ value: "one", label: "One" }]} />
        </Field>
        <Checkbox size="sm">小复选框</Checkbox>
        <Switch aria-label="大开关" size="lg" />
        <Tabs defaultValue="one">
          <TabsList size="md" aria-label="标签">
            <TabsTrigger value="one">One</TabsTrigger>
          </TabsList>
        </Tabs>
        <Badge size="lg">Large</Badge>
      </ThemeProvider>,
    );

    expect(screen.getByRole("textbox", { name: "小输入" })).toHaveClass(
      "mf-control-size-sm",
    );
    expect(screen.getByRole("combobox", { name: "大选择器" })).toHaveClass(
      "mf-control-size-lg",
    );
    expect(screen.getByRole("combobox", { name: "筛选选择器" })).toHaveClass(
      "mf-select--auto",
    );
    expect(screen.getByRole("combobox", { name: "默认筛选选择器" })).toHaveClass(
      "mf-select--auto",
    );
    expect(screen.getByRole("combobox", { name: "表单选择器" })).not.toHaveClass(
      "mf-select--auto",
    );
    expect(screen.getByRole("checkbox").closest("label")).toHaveClass(
      "mf-control-size-sm",
    );
    expect(screen.getByRole("switch", { name: "大开关" })).toHaveClass(
      "mf-control-size-lg",
    );
    expect(screen.getByRole("tablist")).toHaveClass("mf-control-size-md");
    expect(screen.getByText("Large")).toHaveClass("mf-control-size-lg");
  });

  it("supports disabled segmented controls", () => {
    render(
      <ThemeProvider>
        <SegmentedControl
          aria-label="禁用分段"
          defaultValue="one"
          disabled
          size="lg"
          options={[{ value: "one", label: "One" }]}
        />
      </ThemeProvider>,
    );

    expect(screen.getByRole("button", { name: "One" })).toBeDisabled();
    expect(screen.getByRole("group", { name: "禁用分段" })).toHaveClass(
      "mf-control-size-lg",
    );
  });

  it("supports dialog surface sizes", () => {
    render(
      <ThemeProvider>
        <Dialog open>
          <DialogContent size="full">
            <DialogTitle>全宽对话框</DialogTitle>
            <DialogDescription>测试尺寸类。</DialogDescription>
          </DialogContent>
        </Dialog>
      </ThemeProvider>,
    );

    expect(screen.getByRole("dialog")).toHaveClass("mf-surface-size-full");
  });
});
