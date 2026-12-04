import type { ComponentDocContract } from "./schema";

export const coreComponentContracts: ComponentDocContract[] = [
  {
    name: "Button",
    level: "complete",
    definition: "触发明确、可预期的产品操作，并通过变体和尺寸表达动作层级。",
    useWhen: ["用户需要提交、确认、创建、删除或执行一个明确命令。"],
    avoidWhen: ["元素用于页面跳转导航、模式切换或选择表单值时。"],
    alternatives: [
      { component: "Link", when: "操作主要是导航到另一个页面。" },
      { component: "IconButton", when: "操作空间受限且图标含义明确。" },
    ],
    anatomy: [
      { part: "前导图标", purpose: "强化动作识别，可选。" },
      { part: "标签", purpose: "说明动作和对象。" },
      { part: "尾随图标", purpose: "表达展开或方向，可选。" },
    ],
    behavior: {
      model: "原生 button 契约，支持 primary、secondary、ghost、danger 和加载状态。",
      states: ["default", "hover", "active", "focus", "loading", "disabled"],
      events: ["onClick"],
    },
    interaction: {
      keyboard: ["Enter 和 Space 触发操作。"],
      focus: "保留可见焦点环；禁用状态不可聚焦。",
    },
    content: {
      labels: ["使用动宾结构，避免只有“确定”。"],
      error: "异步失败由上层反馈，不在按钮内静默吞掉。",
      localization: "可见标签由产品文案提供。",
    },
    visual: {
      sizes: ["sm", "md", "lg"],
      density: "未显式 size 时继承密度。",
      responsive: "同一操作行必须保持同一外框高度。",
    },
    related: ["IconButton", "Toolbar"],
    keywords: ["button", "action", "submit", "按钮", "操作"],
    exampleIds: ["button-variants", "button-loading"],
  },
  {
    name: "Input",
    level: "complete",
    definition: "采集单行文本、邮箱、URL 或其他短文本值。",
    useWhen: ["字段只需要一行自由文本或浏览器原生输入类型。"],
    avoidWhen: ["需要多行内容、可搜索选项或结构化数值步进时。"],
    alternatives: [
      { component: "Textarea", when: "内容通常超过一行。" },
      { component: "Select", when: "值来自有限已知选项。" },
      { component: "NumberInput", when: "需要数值步进和范围约束。" },
    ],
    anatomy: [
      { part: "输入框", purpose: "承载原生单行值。" },
      { part: "Field 标签", purpose: "由 Field 提供可读名称、帮助和错误。" },
    ],
    behavior: {
      model: "继承原生 input 受控与非受控契约，并支持尺寸和无效状态。",
      states: ["default", "hover", "focus", "invalid", "disabled"],
      events: ["onChange", "onInput"],
    },
    interaction: {
      keyboard: ["遵循浏览器原生文本编辑快捷键。"],
      focus: "获得焦点时显示边框与焦点环。",
    },
    content: {
      labels: ["通过 Field 提供标签，不把 placeholder 当唯一标签。"],
      error: "错误由 Field 与 aria-invalid/aria-describedby 关联。",
      localization: "placeholder 和帮助文案由产品提供。",
    },
    visual: {
      sizes: ["sm", "md", "lg"],
      density: "未显式 size 时继承密度。",
      responsive: "同排字段保持相同外框高度。",
    },
    related: ["Field", "SearchInput", "PasswordInput", "InputGroup"],
    keywords: ["input", "text", "email", "输入", "文本框"],
    exampleIds: ["input-default", "input-invalid"],
  },
  {
    name: "Card",
    level: "complete",
    definition: "承载一个主要内容任务的实色产品表面，并拥有唯一边框层。",
    useWhen: ["需要把相关内容或一个主要任务组合成清晰表面。"],
    avoidWhen: ["只是页面分区、嵌套分组或需要第二个边框容器时。"],
    alternatives: [
      { component: "Surface", when: "需要更轻的产品面板或材质层级。" },
      { component: "Separator", when: "只需分组，不需要表面边界。" },
    ],
    anatomy: [
      { part: "CardHeader", purpose: "承载标题、说明和头部操作。" },
      { part: "CardContent", purpose: "承载主体内容。" },
      { part: "CardFooter", purpose: "承载尾部操作，可选。" },
      { part: "边框层", purpose: "由 Card 自身管理边框、圆角和方向性描边。" },
    ],
    behavior: {
      model: "非交互容器；交互由内部 Button、Link 或业务组件承担。",
      states: ["default"],
    },
    interaction: {
      keyboard: ["Card 本身不增加键盘操作。"],
      focus: "不自动聚焦，内部交互保持原有焦点顺序。",
    },
    content: {
      labels: [
        "标题说明任务边界，避免只写分类名。",
        "标题已表达用途时，不自动增加重复含义的 CardDescription。",
        "说明文案只用于风险、限制、权限、错误或不可逆后果。",
      ],
      empty: "空状态放在 CardContent 内并使用 EmptyState。",
      localization: "文案由页面业务内容提供。",
    },
    visual: {
      sizes: ["md"],
      density:
        "舒适模式使用 24px 面板内边距、8px 标题描述间距和 16px 标题组到内容间距；紧凑模式使用 20px 内边距和 12px 块间距。",
      responsive:
        "不嵌套 Card；并排 Card 应共享布局轨道，同语义标题、内容起点和分隔线误差不超过 1px。",
    },
    related: ["Surface", "PageHeader"],
    keywords: ["card", "panel", "container", "卡片", "面板"],
    exampleIds: ["card-default"],
  },
  {
    name: "Dialog",
    level: "complete",
    definition: "中断当前流程并要求用户完成一个聚焦任务的模态浮层。",
    useWhen: ["任务必须完成或取消后才能继续，且需要保持上下文隔离。"],
    avoidWhen: ["只是非阻塞提示、轻量菜单或侧边详情。"],
    alternatives: [
      { component: "AlertDialog", when: "需要破坏性或不可逆确认。" },
      { component: "Drawer", when: "任务可与非模态页面并行查看。" },
      { component: "Popover", when: "只是轻量上下文交互。" },
    ],
    anatomy: [
      { part: "Trigger", purpose: "打开对话框。" },
      { part: "Overlay", purpose: "隔离背景交互。" },
      { part: "Content", purpose: "承载标题、描述和表单。" },
      { part: "Close", purpose: "关闭对话框或显式取消。" },
    ],
    behavior: {
      model: "受控或非受控开放状态，关闭后恢复触发元素焦点。",
      states: ["closed", "opening", "open", "closing"],
      events: ["onOpenChange"],
    },
    interaction: {
      keyboard: ["Escape 关闭；Tab 在对话框内循环。"],
      focus: "打开时移入内容，关闭时恢复到触发元素。",
    },
    content: {
      labels: ["必须有可读标题；描述用于说明影响。"],
      error: "表单错误保留在对话框内并关联字段。",
    },
    visual: {
      sizes: ["sm", "md", "lg", "full"],
      density:
        "内容内边距使用 panel-inset；标题与描述使用 8px，描述到主体使用 16px，Footer 与主体使用 24px。",
      responsive: "移动端限制宽度和视口高度，内容可滚动。",
    },
    related: ["AlertDialog", "Drawer", "Popover"],
    keywords: ["dialog", "modal", "overlay", "对话框", "模态"],
    exampleIds: ["dialog-default", "dialog-form"],
  },
  {
    name: "Tabs",
    level: "complete",
    definition: "在同一上下文中的多个并列视图之间切换，不用于一次性决策。",
    useWhen: ["多个平级视图共享同一页面上下文并需要快速切换。"],
    avoidWhen: ["选项选择会提交一个值，或不同视图应拥有独立 URL 和页面语义。"],
    alternatives: [
      { component: "SegmentedControl", when: "紧凑模式切换且不需要面板语义。" },
      { component: "RadioGroup", when: "用户需要选择并确认一个结构化值。" },
    ],
    anatomy: [
      { part: "TabsList", purpose: "承载触发器并表达 tablist。" },
      { part: "TabsTrigger", purpose: "选择当前视图。" },
      { part: "TabsContent", purpose: "承载与触发器关联的面板。" },
    ],
    behavior: {
      model: "受控或非受控 value，决定当前触发器与内容面板。",
      states: ["default", "selected", "focus", "disabled"],
      events: ["onValueChange"],
    },
    interaction: {
      keyboard: ["方向键切换触发器；Home/End 跳转首尾。"],
      focus: "roving tabindex，焦点保持在 tablist 中。",
    },
    content: {
      labels: ["标签应短且保持同一粒度。"],
      empty: "面板空状态由 TabsContent 内部内容承担。",
      localization: "标签由业务提供，可访问名称可覆盖。",
    },
    visual: {
      sizes: ["sm", "md", "lg"],
      density: "继承当前密度。",
      responsive: "窄屏允许横向滚动，不压缩到不可读。",
    },
    related: ["SegmentedControl", "Stepper"],
    keywords: ["tabs", "view switch", "panel", "标签页", "切换"],
    exampleIds: ["tabs-default"],
  },
  {
    name: "DataGrid",
    level: "complete",
    definition:
      "面向数据密集任务的交互表格，负责排序、筛选、分组、选择、列设置和大数据渲染。",
    useWhen: ["数据需要排序、筛选、分组、选择、虚拟化或列配置。"],
    avoidWhen: ["只是少量静态表格或简单键值摘要。"],
    alternatives: [
      { component: "Table", when: "只需语义化静态表格。" },
      { component: "DescriptionList", when: "数据是字段和值摘要。" },
    ],
    anatomy: [
      { part: "Toolbar", purpose: "搜索、筛选和批量操作入口。" },
      { part: "Header", purpose: "列标题、排序和列操作。" },
      { part: "Rows", purpose: "可扫描数据行和选择状态。" },
      { part: "Group rows", purpose: "按列值聚合行并提供展开和收起控制。" },
      { part: "Footer", purpose: "分页和选中信息。" },
      { part: "Mobile cards", purpose: "窄屏替代行布局。" },
    ],
    behavior: {
      model:
        "默认管理客户端排序、筛选、分组、展开、选择和分页；state/initialState/onStateChange 可统一受控，manualPagination/manualFiltering/manualSorting 与 rowCount 接服务端数据。",
      states: [
        "default",
        "server-controlled",
        "grouped",
        "expanded",
        "loading",
        "empty",
        "selected",
        "error",
      ],
      events: ["onStateChange", "onRowSelectionChange", "onRowClick"],
    },
    interaction: {
      keyboard: [
        "排序、选择、列菜单和批量操作保持键盘可达。",
        "分组行通过按钮展开/收起，状态由 aria-expanded 表达。",
        "网格单元使用 roving focus：方向键移动，Home/End 行内跳转，Ctrl/Command + Home/End 跳到首尾单元，Enter 打开行详情。",
      ],
      focus: "同一时刻只有活动网格单元进入 Tab 顺序；列菜单关闭后焦点返回触发按钮。",
    },
    content: {
      labels: ["列标题必须稳定、简短且可排序时保持可读。"],
      empty: "空数据使用 EmptyState 语义并提供下一步。",
      error: "错误不得伪装成空数据。",
      localization: "日期、数字和内置操作文案使用 LocaleProvider。",
    },
    visual: {
      sizes: ["md"],
      density:
        "Header 固定 36px；数据行舒适模式 40px、紧凑模式 36px；工具栏内部使用 8px，数据区保持全宽分隔线。",
      responsive:
        "窄屏使用移动端卡片或详情视图，不横向挤压关键操作；并排数据模块的分隔线必须由共享布局轨道对齐。",
    },
    related: ["Table", "FilterBuilder", "ColumnSettings", "SavedViews", "Pagination"],
    keywords: [
      "data grid",
      "table",
      "sort",
      "filter",
      "group",
      "saved view",
      "select",
      "表格",
      "分组",
      "数据",
    ],
    exampleIds: [
      "data-grid-default",
      "data-grid-server",
      "data-grid-grouped",
      "data-grid-empty",
      "data-grid-mobile",
    ],
  },
  {
    name: "PageBreadcrumb",
    level: "complete",
    definition: "标准页面路径和可选上一级返回入口，用于表达当前页面在层级中的位置。",
    useWhen: ["页面属于明确的层级结构，或需要提供返回上一级入口。"],
    avoidWhen: ["路径不是页面层级、只是操作历史或需要自定义探索路径时。"],
    alternatives: [
      { component: "Breadcrumb", when: "路径结构需要完全自定义组合。" },
      { component: "Button", when: "只需单独返回按钮且没有页面路径。" },
    ],
    anatomy: [
      { part: "返回入口", purpose: "跳转到上一级页面，可选。" },
      { part: "分隔线", purpose: "区分返回入口和路径。" },
      { part: "父级链接", purpose: "导航到真实上级页面。" },
      { part: "当前页", purpose: "不可链接并标记 aria-current=page。" },
    ],
    behavior: {
      model: "items 描述路径，back 提供可选父级入口，最后一项自动成为当前页。",
      states: ["default", "with-back"],
    },
    interaction: {
      keyboard: ["所有父级链接和返回入口遵循原生链接键盘行为。"],
      focus: "保持线性焦点顺序，不新增菜单或弹层。",
    },
    content: {
      labels: ["路径项使用真实页面名称，不超过五级。"],
      localization: "默认返回文案由 LocaleProvider 提供。",
    },
    visual: {
      sizes: ["md"],
      density: "继承当前密度。",
      responsive: "允许自然换行，不使用 Card 或 Surface 包裹。",
    },
    related: ["PageHeader", "Breadcrumb"],
    keywords: ["breadcrumb", "page path", "parent", "返回上一级", "面包屑"],
    exampleIds: ["page-breadcrumb-default", "page-breadcrumb-back"],
  },
];
