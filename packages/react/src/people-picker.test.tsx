import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PeoplePicker, ThemeProvider, type PeoplePickerOrganization } from "./index";

const organizations: PeoplePickerOrganization[] = [
  {
    id: "product",
    name: "产品与设计",
    memberCount: 2,
    members: [
      { id: "lin", name: "林屿", description: "产品负责人" },
      { id: "qiao", name: "乔安", description: "交互设计" },
    ],
    children: [
      {
        id: "design-systems",
        name: "设计系统",
        members: [{ id: "mira", name: "Mira Chen", description: "Design systems" }],
      },
    ],
  },
  {
    id: "engineering",
    name: "工程",
    members: [{ id: "noah", name: "Noah Li", description: "平台工程" }],
  },
];

function renderPicker(picker: React.ReactNode) {
  return render(<ThemeProvider initialMode="light">{picker}</ThemeProvider>);
}

describe("PeoplePicker", () => {
  it("selects one person and closes immediately", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderPicker(
      <PeoplePicker
        aria-label="选择任务负责人"
        data={{ organizations }}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: /选择任务负责人/ }));
    await user.click(screen.getByRole("option", { name: /乔安/ }));

    expect(onValueChange).toHaveBeenCalledWith("qiao");
    expect(
      screen.getByRole("button", { name: /选择任务负责人: 乔安/ }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("keeps multiple selections as a draft until confirmation", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderPicker(
      <PeoplePicker
        aria-label="选择协作成员"
        mode="multiple"
        data={{ organizations }}
        defaultValue={["lin"]}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: /选择协作成员/ }));
    await user.click(screen.getByRole("checkbox", { name: /乔安/ }));
    expect(onValueChange).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "完成" }));
    expect(onValueChange).toHaveBeenCalledWith(["lin", "qiao"]);
    expect(
      screen.getByRole("button", { name: /选择协作成员: 已选 2 人/ }),
    ).toBeInTheDocument();
  });

  it("discards an unconfirmed multiple draft", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderPicker(
      <PeoplePicker
        aria-label="选择协作成员"
        mode="multiple"
        data={{ organizations }}
        defaultValue={["lin"]}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: /选择协作成员/ }));
    await user.click(screen.getByRole("checkbox", { name: /乔安/ }));
    await user.click(screen.getByRole("button", { name: "取消" }));

    expect(onValueChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: /选择协作成员/ }));
    expect(screen.getByRole("checkbox", { name: /林屿/ })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /乔安/ })).not.toBeChecked();
  });

  it("selects all people in an organization subtree", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderPicker(
      <PeoplePicker
        aria-label="选择协作成员"
        mode="multiple"
        data={{ organizations }}
        onValueChange={onValueChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: /选择协作成员/ }));
    await user.click(
      screen.getByRole("checkbox", {
        name: "选择 产品与设计 下全部人员",
      }),
    );
    await user.click(screen.getByRole("button", { name: "完成" }));

    expect(onValueChange).toHaveBeenCalledWith(["lin", "qiao", "mira"]);
  });

  it("shows an indeterminate organization state for a partial descendant selection", async () => {
    const user = userEvent.setup();
    renderPicker(
      <PeoplePicker aria-label="选择协作成员" mode="multiple" data={{ organizations }} />,
    );

    await user.click(screen.getByRole("button", { name: /选择协作成员/ }));
    await user.click(screen.getByRole("checkbox", { name: /林屿/ }));

    expect(
      screen.getByRole("checkbox", {
        name: "选择 产品与设计 下全部人员",
      }),
    ).toHaveAttribute("data-state", "indeterminate");
  });

  it("moves through people with arrow keys", async () => {
    const user = userEvent.setup();
    renderPicker(
      <PeoplePicker aria-label="选择协作成员" mode="multiple" data={{ organizations }} />,
    );

    await user.click(screen.getByRole("button", { name: /选择协作成员/ }));
    const firstPerson = screen.getByRole("checkbox", { name: /林屿/ });
    const secondPerson = screen.getByRole("checkbox", { name: /乔安/ });
    firstPerson.focus();
    await user.keyboard("{ArrowDown}");

    expect(secondPerson).toHaveFocus();
  });

  it("searches all loaded people and shows their organization path", async () => {
    const user = userEvent.setup();
    renderPicker(<PeoplePicker aria-label="选择任务负责人" data={{ organizations }} />);

    await user.click(screen.getByRole("button", { name: /选择任务负责人/ }));
    await user.type(screen.getByRole("searchbox", { name: "搜索人员" }), "Mira");

    expect(screen.getByText(/产品与设计 \/ 设计系统/)).toBeInTheDocument();
    await user.click(screen.getByRole("option", { name: /Mira Chen/ }));
    expect(
      screen.getByRole("button", { name: /选择任务负责人: Mira Chen/ }),
    ).toBeInTheDocument();
  });

  it("loads lazy members and uses a remote people search", async () => {
    const user = userEvent.setup();
    const loadMembers = vi
      .fn()
      .mockResolvedValue([
        { id: "remote-person", name: "Remote Person", description: "Platform" },
      ]);
    const searchPeople = vi.fn().mockResolvedValue([
      {
        person: {
          id: "searched-person",
          name: "Searched Person",
          description: "Runtime",
        },
        organizationPath: ["工程", "运行时"],
      },
    ]);
    renderPicker(
      <PeoplePicker
        aria-label="选择任务负责人"
        data={{
          organizations: [
            {
              id: "remote",
              name: "远程组织",
              hasMoreMembers: true,
              memberCount: 1,
            },
          ],
          loadMembers,
          searchPeople,
        }}
      />,
    );

    await user.click(screen.getByRole("button", { name: /选择任务负责人/ }));
    expect(await screen.findByText("Remote Person")).toBeInTheDocument();
    expect(loadMembers).toHaveBeenCalledWith(
      "remote",
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );

    await user.type(screen.getByRole("searchbox", { name: "搜索人员" }), "Searched");
    expect(await screen.findByText("Searched Person")).toBeInTheDocument();
    await waitFor(() =>
      expect(searchPeople).toHaveBeenCalledWith(
        "Searched",
        expect.objectContaining({ signal: expect.any(AbortSignal) }),
      ),
    );
  });

  it("enforces the maximum number of selected people", async () => {
    const user = userEvent.setup();
    renderPicker(
      <PeoplePicker
        aria-label="选择协作成员"
        mode="multiple"
        maxSelected={1}
        data={{ organizations }}
        defaultValue={["lin"]}
      />,
    );

    await user.click(screen.getByRole("button", { name: /选择协作成员/ }));
    await user.click(screen.getByRole("checkbox", { name: /乔安/ }));

    expect(screen.getByRole("alert")).toHaveTextContent("最多选择 1 人");
    expect(screen.getByRole("checkbox", { name: /乔安/ })).not.toBeChecked();
  });

  it("uses a two-level organization and people flow on mobile", async () => {
    const user = userEvent.setup();
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(max-width: 760px)",
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }));

    try {
      renderPicker(<PeoplePicker aria-label="选择任务负责人" data={{ organizations }} />);

      await user.click(screen.getByRole("button", { name: /选择任务负责人/ }));
      expect(screen.getByText("产品与设计")).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "工程" }));
      expect(screen.getByRole("button", { name: "返回组织" })).toBeInTheDocument();
      expect(screen.getByText("Noah Li")).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "返回组织" }));
      expect(screen.getByText("产品与设计")).toBeInTheDocument();
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
