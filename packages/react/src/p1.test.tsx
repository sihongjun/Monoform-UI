import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  NumberInput,
  Pagination,
  PasswordInput,
  Stepper,
  ThemeProvider,
} from "./index";

describe("P1 interactions", () => {
  it("opens a labeled modal dialog", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <Dialog>
          <DialogTrigger asChild>
            <button type="button">Open settings</button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle>Workspace settings</DialogTitle>
            <DialogDescription>Update the policy for this workspace.</DialogDescription>
          </DialogContent>
        </Dialog>
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Open settings" }));
    expect(
      screen.getByRole("dialog", { name: "Workspace settings" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Update the policy for this workspace.")).toBeInTheDocument();
  });

  it("toggles password visibility", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <PasswordInput aria-label="Service token" defaultValue="secret" />
      </ThemeProvider>,
    );

    const input = screen.getByLabelText("Service token");
    expect(input).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: "显示密码" }));
    expect(input).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "隐藏密码" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("increments and clamps number input values", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <NumberInput aria-label="Agents" defaultValue={2} min={1} max={3} />
      </ThemeProvider>,
    );

    const input = screen.getByLabelText("Agents");
    await user.click(screen.getByRole("button", { name: "增大数值" }));
    expect(input).toHaveValue(3);
    expect(screen.getByRole("button", { name: "增大数值" })).toBeDisabled();
  });

  it("changes page and step state", async () => {
    const user = userEvent.setup();

    function Harness() {
      const [page, setPage] = useState(2);
      const [step, setStep] = useState(0);
      return (
        <>
          <Pagination page={page} pageCount={8} onPageChange={setPage} />
          <Stepper
            current={step}
            onStepClick={setStep}
            steps={[{ label: "One" }, { label: "Two" }]}
          />
          <span>{`page-${page}-step-${step}`}</span>
        </>
      );
    }

    render(
      <ThemeProvider>
        <Harness />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: "第 3 页" }));
    await user.click(screen.getByRole("button", { name: /Two/ }));
    expect(screen.getByText("page-3-step-1")).toBeInTheDocument();
  });
});
