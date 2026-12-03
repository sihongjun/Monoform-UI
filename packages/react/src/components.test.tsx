import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type FormEvent } from "react";
import {
  AIStatusPill,
  Avatar,
  Button,
  Checkbox,
  Field,
  IconButton,
  Input,
  Link,
  Progress,
  SegmentedControl,
  Switch,
  ThemeProvider,
  useTheme,
} from "./index";

describe("Monoform UI", () => {
  it("supports native aria-label and uncontrolled segmented state", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <SegmentedControl
          aria-label="视图"
          defaultValue="list"
          options={[
            { value: "list", label: "列表" },
            { value: "grid", label: "网格" },
          ]}
        />
      </ThemeProvider>,
    );

    expect(screen.getByRole("group", { name: "视图" })).toBeInTheDocument();
    const list = screen.getByRole("button", { name: "列表" });
    const grid = screen.getByRole("button", { name: "网格" });
    expect(list).toHaveAttribute("aria-pressed", "true");
    await user.click(grid);
    expect(grid).toHaveAttribute("aria-pressed", "true");
  });

  it("exposes loading state through disabled and aria-busy", () => {
    render(
      <ThemeProvider>
        <Button loading>Saving changes</Button>
      </ThemeProvider>,
    );

    const button = screen.getByRole("button", { name: "Saving changes" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });

  it("defaults buttons to non-submit and preserves explicit submit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());

    render(
      <form onSubmit={onSubmit}>
        <Button>Cancel</Button>
        <IconButton label="More">...</IconButton>
        <Button type="submit">Submit</Button>
      </form>,
    );

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await user.click(screen.getByRole("button", { name: "More" }));
    expect(onSubmit).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("enforces safe external links and recovers avatar failures", () => {
    render(
      <>
        <Link external href="https://example.com" rel="opener nofollow">
          External
        </Link>
        <Avatar src="/missing.png" alt="Profile" fallback="SJ" />
      </>,
    );

    const link = screen.getByRole("link", { name: "External" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "nofollow noopener noreferrer");

    fireEvent.error(screen.getByRole("img", { name: "Profile" }));
    expect(screen.queryByRole("img", { name: "Profile" })).not.toBeInTheDocument();
    expect(screen.getByText("SJ")).toBeInTheDocument();
  });

  it("keeps progress values within a valid ARIA range", () => {
    render(
      <ThemeProvider>
        <Progress value={30} max={0} />
      </ThemeProvider>,
    );

    const progress = screen.getByRole("progressbar");
    expect(progress).toHaveAttribute("aria-valuemax", "100");
    expect(progress).toHaveAttribute("aria-valuenow", "30");
  });

  it("connects field labels, hints and errors to the input", () => {
    render(
      <ThemeProvider initialMode="light">
        <Field
          label="Workspace name"
          hint="Visible to teammates."
          error="A name is required."
          required
        >
          <Input />
        </Field>
      </ThemeProvider>,
    );

    const input = screen.getByRole("textbox", { name: "Workspace name" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-required", "true");
    expect(input).toHaveAccessibleDescription(
      "Visible to teammates. A name is required.",
    );
  });

  it("supports checkbox and switch interaction", async () => {
    const user = userEvent.setup();

    function Harness() {
      const [checked, setChecked] = useState(false);
      const [enabled, setEnabled] = useState(false);
      return (
        <>
          <Checkbox
            checked={checked}
            onCheckedChange={(value) => setChecked(Boolean(value))}
          >
            Require approval
          </Checkbox>
          <Switch
            checked={enabled}
            onCheckedChange={setEnabled}
            aria-label="Notifications"
          />
        </>
      );
    }

    render(
      <ThemeProvider>
        <Harness />
      </ThemeProvider>,
    );

    const checkbox = screen.getByRole("checkbox", { name: "Require approval" });
    const toggle = screen.getByRole("switch", { name: "Notifications" });
    await user.click(checkbox);
    await user.click(toggle);
    expect(checkbox).toBeChecked();
    expect(toggle).toBeChecked();
  });

  it("keeps segmented control state accessible", async () => {
    const user = userEvent.setup();

    function Harness() {
      const [value, setValue] = useState<"comfortable" | "compact">("comfortable");
      return (
        <SegmentedControl
          ariaLabel="Density"
          value={value}
          onValueChange={setValue}
          options={[
            { value: "comfortable", label: "Comfortable" },
            { value: "compact", label: "Compact" },
          ]}
        />
      );
    }

    render(
      <ThemeProvider>
        <Harness />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Compact" }));
    expect(screen.getByRole("button", { name: "Compact" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Comfortable" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("announces AI status through a polite live region", () => {
    render(
      <ThemeProvider>
        <AIStatusPill state="searching" elapsed="2.4s" />
      </ThemeProvider>,
    );

    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveTextContent("搜索中…");
    expect(status).toHaveTextContent("2.4s");
  });

  it("switches theme, density and color scheme through shared context", async () => {
    const user = userEvent.setup();

    function Controls() {
      const { resolvedMode, density, colorScheme, setMode, setDensity, setColorScheme } =
        useTheme();
      return (
        <>
          <span>{`${resolvedMode}-${density}-${colorScheme}`}</span>
          <button type="button" onClick={() => setMode("dark")}>
            Use dark
          </button>
          <button type="button" onClick={() => setDensity("compact")}>
            Use compact
          </button>
          <button type="button" onClick={() => setColorScheme("jade")}>
            Use jade
          </button>
        </>
      );
    }

    render(
      <ThemeProvider initialMode="light">
        <Controls />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Use dark" }));
    await user.click(screen.getByRole("button", { name: "Use compact" }));
    await user.click(screen.getByRole("button", { name: "Use jade" }));
    expect(screen.getByText("dark-compact-jade")).toBeInTheDocument();
    expect(document.querySelector(".mf-root")).toHaveAttribute(
      "data-mf-color-scheme",
      "jade",
    );
  });
});
