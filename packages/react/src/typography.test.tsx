import { render, screen } from "@testing-library/react";
import { Search } from "lucide-react";
import { Icon, Prose, ThemeProvider } from "./index";

describe("typography primitives", () => {
  it("renders labeled and decorative icons with standard classes", () => {
    const { container } = render(
      <ThemeProvider>
        <Icon icon={Search} label="搜索" size="lg" />
        <Icon icon={Search} />
      </ThemeProvider>,
    );

    expect(screen.getByRole("img", { name: "搜索" })).toHaveClass(
      "mf-icon",
      "mf-icon--lg",
    );
    const icons = container.querySelectorAll(".mf-icon");
    expect(icons[1]).toHaveAttribute("aria-hidden", "true");
    expect(icons[1]).toHaveClass("mf-icon--md");
  });

  it("renders long-form content with optional indentation", () => {
    const { rerender } = render(
      <ThemeProvider>
        <Prose>
          <p>第一段</p>
          <p>第二段</p>
        </Prose>
      </ThemeProvider>,
    );

    const prose = screen.getByText("第一段").parentElement;
    expect(prose).toHaveClass("mf-prose", "mf-prose--md");
    expect(prose).not.toHaveClass("mf-prose--indent");

    rerender(
      <ThemeProvider>
        <Prose size="sm" indent>
          <p>第一段</p>
        </Prose>
      </ThemeProvider>,
    );
    expect(screen.getByText("第一段").parentElement).toHaveClass(
      "mf-prose--sm",
      "mf-prose--indent",
    );
  });
});
