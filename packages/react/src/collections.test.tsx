import { render, screen } from "@testing-library/react";
import { DocumentList, MediaGrid, distributeMasonryItems } from "./index";
import { ThemeProvider } from "./theme";

describe("collection layouts", () => {
  it("round-robins the initial masonry set and places appended items in the shortest measured column", () => {
    const items = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }, { id: "e" }];
    const columns = distributeMasonryItems(
      items,
      new Set(["a", "b", "c"]),
      { a: 120, b: 80, c: 40, d: 30, e: 20 },
      2,
    );

    expect(columns.map((column) => column.map((item) => item.id))).toEqual([
      ["a", "c"],
      ["b", "d", "e"],
    ]);
  });

  it("renders standard and masonry media collections", () => {
    const items = [
      {
        id: "product",
        src: "/media-backdrop-product.webp",
        alt: "产品工作区",
        title: "产品工作区",
      },
      {
        id: "orbit",
        src: "/image-orbit.svg",
        alt: "轨道视觉",
        title: "轨道视觉",
      },
      {
        id: "structure",
        src: "/image-structure.svg",
        alt: "结构视觉",
        title: "结构视觉",
      },
    ];

    const { container } = render(
      <ThemeProvider>
        <MediaGrid items={items} columns={2} aria-label="标准图片集合" />
        <MediaGrid items={items} columns={2} layout="masonry" aria-label="瀑布图片集合" />
      </ThemeProvider>,
    );

    expect(screen.getByRole("list", { name: "标准图片集合" })).toHaveAttribute(
      "data-layout",
      "grid",
    );
    expect(screen.getByRole("list", { name: "瀑布图片集合" })).toHaveAttribute(
      "data-layout",
      "masonry",
    );
    expect(screen.getAllByRole("img", { name: "产品工作区" })).toHaveLength(2);
    expect(container.querySelectorAll('[data-mf-masonry-column="0"]')).toHaveLength(2);
  });

  it("renders document collections in list and card layouts", () => {
    render(
      <ThemeProvider>
        <DocumentList
          aria-label="文档列表"
          items={[
            {
              id: "policy",
              title: "运行策略.md",
              description: "生产环境策略说明",
              fileType: "Markdown",
              size: "18 KB",
              updatedAt: "今天",
            },
          ]}
        />
        <DocumentList
          aria-label="文档卡片"
          layout="cards"
          items={[
            {
              id: "report",
              title: "季度报告.pdf",
              description: "平台运行分析",
              fileType: "PDF",
              size: "2.4 MB",
              owner: "平台团队",
            },
          ]}
        />
      </ThemeProvider>,
    );

    expect(screen.getByRole("list", { name: "文档列表" })).toHaveAttribute(
      "data-layout",
      "list",
    );
    expect(screen.getByRole("list", { name: "文档卡片" })).toHaveAttribute(
      "data-layout",
      "cards",
    );
    expect(screen.getByText("运行策略.md")).toBeInTheDocument();
    expect(screen.getByText("季度报告.pdf")).toBeInTheDocument();
  });
});
