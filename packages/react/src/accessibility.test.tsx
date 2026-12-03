import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import {
  AICreationInput,
  AgentInput,
  ApprovalRequest,
  Alert,
  Autocomplete,
  Button,
  Checkbox,
  CheckboxGroup,
  ClarificationPrompt,
  ContextMeter,
  EvaluationSummary,
  Field,
  FileInput,
  Input,
  InputGroup,
  ModelSelector,
  PeoplePicker,
  RangeSlider,
  PlanReview,
  RunOverview,
  SegmentedControl,
  Select,
  Slider,
  Switch,
  ThemeProvider,
  TraceViewer,
  TreeSelect,
} from "./index";

describe("accessibility", () => {
  it("has no detectable violations in the core control sample", async () => {
    const { container } = render(
      <ThemeProvider initialMode="light">
        <Button>Save</Button>
        <Field label="Workspace" hint="Shown to teammates.">
          <Input />
        </Field>
        <Field label="Plan">
          <Select
            options={[
              { value: "team", label: "Team" },
              { value: "enterprise", label: "Enterprise" },
            ]}
          />
        </Field>
        <Checkbox defaultChecked>Require approval</Checkbox>
        <Switch aria-label="Notifications" />
        <SegmentedControl
          ariaLabel="Density"
          value="comfortable"
          onValueChange={() => undefined}
          options={[
            { value: "comfortable", label: "Comfortable" },
            { value: "compact", label: "Compact" },
          ]}
        />
        <Alert title="Ready">All services are operating normally.</Alert>
      </ThemeProvider>,
    );

    const results = await axe.run(container);

    expect(results.violations).toEqual([]);
  });

  it("has semantic names and roles for advanced inputs", async () => {
    const { container } = render(
      <ThemeProvider initialMode="dark">
        <Field label="Workspace namespace" hint="Lowercase only.">
          <InputGroup prefix="workspace/" suffix=".dev" />
        </Field>
        <CheckboxGroup
          label="Access"
          options={[
            { value: "read", label: "Read" },
            { value: "write", label: "Write" },
          ]}
        />
        <Slider aria-label="Concurrency" defaultValue={4} min={1} max={8} />
        <RangeSlider aria-label="Latency budget" defaultValue={{ start: 20, end: 80 }} />
        <Autocomplete
          aria-label="Owning team"
          options={[{ value: "platform", label: "Platform" }]}
        />
        <TreeSelect
          aria-label="Workspace tree"
          nodes={[{ value: "platform", label: "Platform" }]}
        />
        <FileInput aria-label="Supporting files" description="PDF or text." />
        <AgentInput
          models={[{ value: "gpt-5", label: "GPT-5" }]}
          parameters={[
            {
              name: "mode",
              label: "运行模式",
              options: [
                { value: "agent", label: "智能体" },
                { value: "chat", label: "对话" },
              ],
            },
          ]}
          onSubmit={() => undefined}
        />
        <AICreationInput
          references={[
            {
              id: "subject",
              label: "Silver explorer",
              description: "Saved agent subject",
            },
          ]}
          cost={{ remaining: 8, total: 9 }}
          onSubmit={() => undefined}
        />
        <ClarificationPrompt
          options={[
            { value: "safe", label: "Safe", description: "Review first" },
            { value: "fast", label: "Fast", description: "Deploy now" },
          ]}
          onSubmit={() => undefined}
        />
        <ApprovalRequest
          title="Allow deployment"
          items={[{ label: "Environment", value: "Production" }]}
          onApprove={() => undefined}
          onReject={() => undefined}
        />
        <PlanReview
          steps={[{ id: "scan", label: "Scan the repository" }]}
          onApprove={() => undefined}
          onRequestChanges={() => undefined}
        />
        <ModelSelector
          options={[
            {
              value: "gpt-5",
              label: "GPT-5",
              description: "General reasoning",
              contextWindow: "128K",
            },
            {
              value: "local",
              label: "Local model",
              description: "Runs on this device",
              contextWindow: "32K",
            },
          ]}
        />
        <ContextMeter used={72} limit={128} reserved={8} />
      </ThemeProvider>,
    );

    const results = await axe.run(container);

    expect(results.violations).toEqual([]);
  });

  it("has no detectable violations in an open people picker", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider initialMode="light">
        <PeoplePicker
          aria-label="选择任务负责人"
          mode="multiple"
          data={{
            organizations: [
              {
                id: "platform",
                name: "平台",
                members: [
                  { id: "mira", name: "Mira Chen", description: "Design systems" },
                ],
              },
            ],
          }}
        />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: /选择任务负责人/ }));
    const results = await axe.run(document.body);

    expect(results.violations).toEqual([]);
  });

  it("has no detectable violations in harness run and trace views", async () => {
    const { container } = render(
      <ThemeProvider initialMode="dark">
        <RunOverview
          title="回归评测"
          status="running"
          progress={50}
          metrics={[{ id: "pass", label: "通过率", value: "83%" }]}
        />
        <TraceViewer
          aria-label="评测执行 Trace"
          defaultSelectedId="tool"
          spans={[
            {
              id: "agent",
              name: "Agent",
              type: "agent",
              status: "running",
              children: [
                {
                  id: "tool",
                  name: "search_runs",
                  type: "tool",
                  status: "error",
                  input: "{}",
                  error: "Tool timed out",
                  events: [{ id: "timeout", title: "Timeout", status: "error" }],
                },
              ],
            },
          ]}
        />
        <EvaluationSummary
          status="failed"
          primaryScore={{ value: 83 }}
          reason="One span failed."
        />
      </ThemeProvider>,
    );

    const results = await axe.run(container);

    expect(results.violations).toEqual([]);
  });
});
