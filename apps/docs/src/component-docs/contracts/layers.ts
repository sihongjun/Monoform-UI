import type { ComponentDocContract } from "./schema";

export const layerComponentContracts: ComponentDocContract[] = [
  {
    name: "ContextMenu",
    level: "reference",
    definition: "在右键或上下文操作位置打开命令菜单。",
    useWhen: ["对象操作适合通过右键或上下文触发器访问。"],
    avoidWhen: ["关键操作只能通过右键发现，或触屏是唯一入口时。"],
    alternatives: [{ component: "DropdownMenu", when: "有明确可见触发器。" }],
    anatomy: [
      { part: "Trigger area", purpose: "接收上下文操作。" },
      { part: "Menu content", purpose: "承载命令和分组。" },
    ],
    behavior: {
      model: "受控或非受控开放状态，命令执行后关闭。",
      states: ["closed", "open", "focus"],
    },
    interaction: {
      keyboard: ["Shift+F10 或上下文键打开；方向键移动；Escape 关闭。"],
      focus: "打开后进入菜单，关闭后回到原焦点。",
    },
    related: ["DropdownMenu", "Popover"],
    keywords: ["context menu", "right click", "右键", "上下文菜单"],
    exampleIds: ["context-menu-default"],
  },
  {
    name: "Spinner",
    level: "reference",
    definition: "在耗时不可知时表达持续活动状态。",
    useWhen: ["等待时间未知，且需要明确加载反馈。"],
    avoidWhen: ["可以预测内容结构或完成比例时。"],
    alternatives: [
      { component: "Skeleton", when: "内容结构可预测。" },
      { component: "Progress", when: "完成比例可知。" },
    ],
    anatomy: [{ part: "Spinner indicator", purpose: "显示持续旋转状态。" }],
    behavior: {
      model: "展示型活动状态，size 控制尺寸。",
      states: ["loading"],
    },
    interaction: {
      keyboard: ["Spinner 不进入焦点顺序。"],
      focus: "周围区域应提供加载文字或 aria-busy。",
    },
    related: ["Progress", "Skeleton"],
    keywords: ["spinner", "loading", "busy", "加载", "转圈"],
    exampleIds: ["spinner-default"],
  },
];
