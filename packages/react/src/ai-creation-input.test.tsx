import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AICreationInput, ThemeProvider, type AICreationReferenceOption } from "./index";

const references: AICreationReferenceOption[] = [
  {
    id: "silver",
    label: "银色探索者",
    description: "已保存的智能体主体",
  },
];

describe("AICreationInput", () => {
  it("submits the complete creation draft", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <ThemeProvider>
        <AICreationInput
          references={references}
          cost={{ remaining: 8, total: 9 }}
          onSubmit={onSubmit}
        />
      </ThemeProvider>,
    );

    await user.type(
      screen.getByPlaceholderText("上传参考图、输入文字或 @ 主体，描述你想生成的内容。"),
      "生成一张银色智能体海报",
    );
    await user.click(screen.getByRole("button", { name: "开始生成" }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          prompt: "生成一张银色智能体海报",
          mode: "image",
          model: "standard",
          ratio: "1:1",
          resolution: "2K",
          width: 2048,
          height: 2048,
          count: 1,
          referenceIds: [],
          files: [],
        }),
      ),
    );
  });

  it("combines ratio, resolution and dimensions in one settings panel", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <AICreationInput onSubmit={() => undefined} />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: /1:1 · 2K/ }));
    await user.click(screen.getByRole("radio", { name: "16:9" }));
    const fourK = screen.getByRole("button", { name: "4K" });
    expect(fourK.querySelector("svg")).not.toBeInTheDocument();
    await user.click(fourK);

    expect(screen.getByLabelText("宽度")).toHaveValue(4096);
    expect(screen.getByLabelText("高度")).toHaveValue(2304);
  });

  it("inserts a referenced subject from the @ picker", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <ThemeProvider>
        <AICreationInput references={references} onSubmit={onSubmit} />
      </ThemeProvider>,
    );

    const prompt = screen.getByPlaceholderText(
      "上传参考图、输入文字或 @ 主体，描述你想生成的内容。",
    );
    await user.type(prompt, "@银");
    await user.click(screen.getByRole("option", { name: /银色探索者/ }));
    expect(prompt).toHaveValue("@银色探索者");

    await user.click(screen.getByRole("button", { name: "开始生成" }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ referenceIds: ["silver"] }),
      ),
    );
  });

  it("changes the generation count and includes uploaded files", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <ThemeProvider>
        <AICreationInput onSubmit={onSubmit} />
      </ThemeProvider>,
    );

    const file = new File(["image"], "reference.png", { type: "image/png" });
    await user.upload(screen.getByLabelText("选择参考图"), file);
    await user.click(screen.getByRole("button", { name: "1 张" }));
    await user.click(screen.getByRole("button", { name: "3" }));
    expect(screen.getByRole("button", { name: "3 张" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "开始生成" }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ count: 3, files: [file] }),
      ),
    );
  });
});
