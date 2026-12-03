import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Autocomplete,
  CheckboxGroup,
  FileInput,
  InputGroup,
  RangeSlider,
  Slider,
  ThemeProvider,
  TreeSelect,
  type TreeNode,
} from "./index";

const teamOptions = [
  { value: "design", label: "Design systems", description: "Product foundations" },
  { value: "platform", label: "Platform", description: "Runtime and infrastructure" },
  { value: "security", label: "Security", description: "Identity and access" },
];

const workspaceNodes: TreeNode[] = [
  {
    value: "platform",
    label: "Platform",
    description: "Shared services",
    children: [
      {
        value: "runtime",
        label: "Runtime",
        children: [
          { value: "workers", label: "Workers" },
          { value: "queues", label: "Queues" },
        ],
      },
      { value: "storage", label: "Storage" },
    ],
  },
  {
    value: "design",
    label: "Design",
    children: [{ value: "tokens", label: "Tokens" }],
  },
];

describe("advanced inputs", () => {
  it("connects an input group to its field metadata", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <InputGroup
          aria-label="Workspace slug"
          aria-describedby="workspace-hint"
          prefix="monoform.dev/"
          suffix=".app"
        />
        <span id="workspace-hint">Use lowercase letters only.</span>
      </ThemeProvider>,
    );

    const input = screen.getByRole("textbox", { name: "Workspace slug" });
    await user.type(input, "northstar");
    expect(input).toHaveValue("northstar");
    expect(input).toHaveAccessibleDescription("Use lowercase letters only.");
    expect(screen.getByText("monoform.dev/")).toBeInTheDocument();
    expect(screen.getByText(".app")).toBeInTheDocument();
  });

  it("updates a checkbox group as one controlled value", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ThemeProvider>
        <CheckboxGroup
          label="Access scopes"
          defaultValue={["read"]}
          onValueChange={onValueChange}
          options={[
            { value: "read", label: "Read", description: "View records" },
            { value: "write", label: "Write", description: "Edit records" },
          ]}
        />
      </ThemeProvider>,
    );

    expect(screen.getByRole("checkbox", { name: /Read/ })).toBeChecked();
    await user.click(screen.getByRole("checkbox", { name: /Write/ }));
    expect(onValueChange).toHaveBeenLastCalledWith(["read", "write"]);
    await user.click(screen.getByRole("checkbox", { name: /Read/ }));
    expect(onValueChange).toHaveBeenLastCalledWith(["write"]);
  });

  it("reports changes for single and range sliders", () => {
    const onSliderChange = vi.fn();
    const onRangeChange = vi.fn();
    render(
      <ThemeProvider>
        <Slider
          aria-label="Concurrency"
          defaultValue={4}
          min={1}
          max={8}
          onValueChange={onSliderChange}
          formatValue={(value) => `${value} agents`}
        />
        <RangeSlider
          aria-label="Latency budget"
          defaultValue={{ start: 20, end: 80 }}
          onValueChange={onRangeChange}
          formatValue={(value) => `${value}ms`}
        />
      </ThemeProvider>,
    );

    const slider = screen.getByRole("slider", { name: "Concurrency" });
    fireEvent.change(slider, { target: { value: "5" } });
    expect(onSliderChange).toHaveBeenLastCalledWith(5);
    expect(slider).toHaveAttribute("aria-valuetext", "5 agents");

    const endSlider = screen.getByRole("slider", { name: "Latency budget最大值" });
    fireEvent.change(endSlider, { target: { value: "79" } });
    expect(onRangeChange).toHaveBeenLastCalledWith({ start: 20, end: 79 });
  });

  it("selects a suggestion while retaining free text", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onOptionSelect = vi.fn();
    render(
      <ThemeProvider>
        <Autocomplete
          aria-label="Owning team"
          options={teamOptions}
          onValueChange={onValueChange}
          onOptionSelect={onOptionSelect}
        />
      </ThemeProvider>,
    );

    const input = screen.getByRole("combobox", { name: "Owning team" });
    await user.type(input, "desi");
    await user.click(screen.getByRole("option", { name: /Design systems/ }));
    expect(input).toHaveValue("Design systems");
    expect(onValueChange).toHaveBeenLastCalledWith("Design systems");
    expect(onOptionSelect).toHaveBeenLastCalledWith(teamOptions[0]);
  });

  it("expands and selects a nested tree node", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <ThemeProvider>
        <TreeSelect
          aria-label="Workspace tree"
          nodes={workspaceNodes}
          defaultExpanded={["platform"]}
          onValueChange={onValueChange}
        />
      </ThemeProvider>,
    );

    const trigger = screen.getByRole("button", { name: /^Workspace tree:/ });
    await user.click(trigger);
    const platform = screen.getByRole("treeitem", { name: /Platform/ });
    platform.focus();
    await user.keyboard("{ArrowRight}");
    await user.click(screen.getByRole("treeitem", { name: /Runtime/ }));

    expect(onValueChange).toHaveBeenCalledWith(
      "runtime",
      expect.objectContaining({ value: "runtime", label: "Runtime" }),
    );
    expect(trigger).toHaveTextContent("Platform / Runtime");
  });

  it("selects and removes files", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <FileInput aria-label="Workspace files" description="PDF or text" />
      </ThemeProvider>,
    );

    const file = new File(["policy"], "policy.txt", { type: "text/plain" });
    await user.upload(screen.getByLabelText("Workspace files"), file);
    expect(screen.getByText("policy.txt")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "移除文件 policy.txt" }));
    expect(screen.queryByText("policy.txt")).not.toBeInTheDocument();
  });
});
