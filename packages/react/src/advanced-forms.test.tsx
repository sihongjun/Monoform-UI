import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Calendar, Combobox, DatePicker, TagInput, ThemeProvider, Upload } from "./index";

const options = [
  { value: "engineering", label: "Engineering", description: "Build and platform teams" },
  { value: "design", label: "Design", description: "Product and brand" },
  { value: "operations", label: "Operations", description: "Business operations" },
];

describe("advanced form controls", () => {
  it("adds and removes tags from keyboard input", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <TagInput aria-label="Labels" defaultValue={["Critical"]} />
      </ThemeProvider>,
    );

    const input = screen.getByLabelText("Labels");
    await user.type(input, "Production{Enter}");
    expect(screen.getByText("Production")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "移除标签 Critical" }));
    expect(screen.queryByText("Critical")).not.toBeInTheDocument();
  });

  it("filters and selects a combobox option", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <Combobox options={options} aria-label="Team" placeholder="Choose team" />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: /^Team:/ }));
    await user.type(screen.getByRole("combobox", { name: "搜索选项" }), "oper");
    await user.click(screen.getByRole("option", { name: /Operations/ }));
    expect(screen.getByRole("button", { name: /^Team:/ })).toHaveTextContent(
      "Operations",
    );
  });

  it("selects a date through the calendar", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <DatePicker
          aria-label="Deployment date"
          defaultMonth={new Date(2026, 0, 1)}
          locale="en-US"
        />
      </ThemeProvider>,
    );

    const trigger = screen.getByRole("button", { name: /^Deployment date:/ });
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Jan 20, 2026" }));
    expect(trigger).toHaveTextContent("Jan 20, 2026");
  });

  it("uses the locale week start for calendar columns", () => {
    const { container } = render(
      <ThemeProvider locale="zh-CN">
        <Calendar defaultMonth={new Date(2026, 10, 1)} />
      </ThemeProvider>,
    );

    const weekdays = [...container.querySelectorAll(".mf-calendar__weekday")].map(
      (element) => element.textContent,
    );
    expect(weekdays[0]).toBe("一");
    expect(weekdays[6]).toBe("日");
  });

  it("adds a file to the upload list", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ThemeProvider>
        <Upload />
      </ThemeProvider>,
    );

    const file = new File(["policy"], "policy.txt", { type: "text/plain" });
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(input, file);
    expect(input.value).toBe("");
    expect(screen.getByText("policy.txt")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "移除文件 policy.txt" }),
    ).toBeInTheDocument();
  });

  it("applies the accept restriction to dropped files", () => {
    const { container } = render(
      <ThemeProvider>
        <Upload accept=".pdf" />
      </ThemeProvider>,
    );
    const dropzone = container.querySelector(".mf-upload__dropzone")!;
    const textFile = new File(["policy"], "policy.txt", { type: "text/plain" });
    const pdfFile = new File(["policy"], "policy.pdf", { type: "application/pdf" });

    fireEvent.drop(dropzone, { dataTransfer: { files: [textFile] } });
    expect(screen.getByRole("alert")).toHaveTextContent("不支持文件类型：policy.txt");

    fireEvent.drop(dropzone, { dataTransfer: { files: [pdfFile] } });
    expect(screen.getByText("policy.pdf")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
