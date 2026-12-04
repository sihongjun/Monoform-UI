import type { ComponentDocContract } from "./schema";

export const feedbackComponentContracts: ComponentDocContract[] = [
  {
    name: "AlertDialog",
    level: "complete",
    definition: "在破坏性或不可逆操作前要求用户明确确认的模态对话框。",
    useWhen: ["删除、覆盖、撤销权限或其他高风险动作需要最后确认。"],
    avoidWhen: ["操作可轻易撤销、只是普通表单提交或需要复杂编辑时。"],
    alternatives: [
      { component: "Dialog", when: "任务是普通编辑或选择而非风险确认。" },
      { component: "Alert", when: "只需说明风险而不需要立即决策。" },
    ],
    anatomy: [
      { part: "标题", purpose: "说明需要确认的动作。" },
      { part: "描述", purpose: "说明影响和不可逆后果。" },
      { part: "取消与确认", purpose: "提供明确的分支操作。" },
    ],
    behavior: {
      model: "受控或非受控开放状态，确认后调用动作并关闭。",
      states: ["closed", "open", "confirming"],
      events: ["onOpenChange", "onConfirm"],
    },
    interaction: {
      keyboard: ["Escape 取消；Tab 在对话框内循环。"],
      focus: "默认聚焦低风险操作，关闭后恢复触发元素。",
    },
    content: {
      labels: ["确认按钮使用具体动词，不使用模糊的“确定”。"],
      error: "动作失败时保留对话框并说明原因。",
      localization: "取消和关闭名称支持本地化。",
    },
    visual: {
      sizes: ["sm", "md"],
      density:
        "使用与 Dialog 相同的 panel-inset、compound 和 block 间距；危险操作按钮共享同一行高度。",
      responsive: "移动端保持按钮可读并提供足够间距。",
    },
    related: ["Dialog", "Alert"],
    keywords: ["alert dialog", "confirm", "destructive", "确认", "删除"],
    exampleIds: ["alert-dialog-default"],
  },
  {
    name: "Drawer",
    level: "complete",
    definition: "从视口边缘进入的侧边任务或详情面板，可保留部分页面上下文。",
    useWhen: ["需要在不完全离开当前页面的情况下查看详情或编辑任务。"],
    avoidWhen: ["任务必须阻断页面、或只是短提示和菜单时。"],
    alternatives: [
      { component: "Dialog", when: "任务必须阻断并集中注意力。" },
      { component: "Popover", when: "只需轻量上下文交互。" },
    ],
    anatomy: [
      { part: "遮罩", purpose: "隔离背景交互。" },
      { part: "侧边面板", purpose: "承载详情或编辑任务。" },
      { part: "关闭操作", purpose: "退出抽屉。" },
    ],
    behavior: {
      model: "受控或非受控开放状态，支持侧边方向和关闭恢复焦点。",
      states: ["closed", "open", "opening", "closing"],
      events: ["onOpenChange"],
    },
    interaction: {
      keyboard: ["Escape 关闭；Tab 在抽屉内循环。"],
      focus: "打开时进入抽屉，关闭后返回触发元素。",
    },
    content: {
      labels: ["必须提供标题和描述或可访问名称。"],
      error: "提交错误保留在抽屉内并关联字段。",
      localization: "关闭名称支持本地化。",
    },
    visual: {
      sizes: ["sm", "md", "lg"],
      density:
        "面板使用 panel-inset；标题与描述使用 8px，主体区块使用 16px，尾部操作与主体使用 24px。",
      responsive: "移动端可占满视口宽度，内容可滚动。",
    },
    related: ["Dialog", "Sidebar", "Popover"],
    keywords: ["drawer", "side panel", "detail", "抽屉", "侧边"],
    exampleIds: ["drawer-default"],
  },
  {
    name: "Popover",
    level: "complete",
    definition: "锚定在触发元素旁的轻量交互浮层。",
    useWhen: ["需要承载少量可交互内容，并保持页面上下文。"],
    avoidWhen: ["内容很多、需要模态阻断或只是短文本提示时。"],
    alternatives: [
      { component: "Tooltip", when: "只需不可交互的短说明。" },
      { component: "HoverCard", when: "主要通过悬停预览丰富内容。" },
      { component: "Dialog", when: "任务需要阻断页面。" },
    ],
    anatomy: [
      { part: "触发器", purpose: "打开浮层。" },
      { part: "内容面板", purpose: "承载轻量交互。" },
      { part: "定位层", purpose: "处理碰撞和视口边界。" },
    ],
    behavior: {
      model: "受控或非受控开放状态，关闭后焦点回到触发器。",
      states: ["closed", "open", "focus"],
      events: ["onOpenChange"],
    },
    interaction: {
      keyboard: ["Enter/Space 打开；Escape 关闭。"],
      focus: "打开后允许进入内容，关闭后恢复触发器焦点。",
    },
    content: {
      labels: ["内容应短小且与触发器直接相关。"],
      error: "复杂错误不应只放在临时浮层中。",
      localization: "关闭和定位行为不依赖固定语言。",
    },
    visual: {
      sizes: ["md"],
      density: "继承密度。",
      responsive: "使用碰撞检测防止超出视口。",
    },
    related: ["Tooltip", "HoverCard", "DropdownMenu"],
    keywords: ["popover", "floating", "contextual", "浮层", "上下文"],
    exampleIds: ["popover-default"],
  },
  {
    name: "Tooltip",
    level: "complete",
    definition: "为图标或控件提供短暂的不可交互解释。",
    useWhen: ["需要补充名称、快捷键或简短说明。"],
    avoidWhen: ["包含按钮、链接或用户必须长期读取的信息。"],
    alternatives: [
      { component: "Popover", when: "需要交互内容。" },
      { component: "HoverCard", when: "需要丰富预览。" },
    ],
    anatomy: [
      { part: "触发器", purpose: "接收悬停或焦点。" },
      { part: "提示气泡", purpose: "显示短说明。" },
    ],
    behavior: {
      model: "悬停和焦点触发，延迟打开并可关闭。",
      states: ["closed", "open"],
    },
    interaction: {
      keyboard: ["触发器聚焦时显示，Escape 可关闭。"],
      focus: "提示不能成为唯一可访问名称。",
    },
    content: {
      labels: ["使用一句短说明，不重复可见标签。"],
      localization: "提示内容由业务本地化。",
    },
    visual: {
      sizes: ["md"],
      density: "继承密度。",
      responsive: "碰撞检测防止超出视口，触屏设备不依赖悬停。",
    },
    related: ["Popover", "HoverCard"],
    keywords: ["tooltip", "hint", "help", "提示", "说明"],
    exampleIds: ["tooltip-default"],
  },
  {
    name: "HoverCard",
    level: "complete",
    definition: "在悬停或焦点时预览更丰富的身份或摘要信息。",
    useWhen: ["用户可通过快速预览判断是否进入详情。"],
    avoidWhen: ["内容必须被编辑、触屏是主要场景或信息不可选时。"],
    alternatives: [
      { component: "Popover", when: "需要点击后交互。" },
      { component: "Tooltip", when: "只需短文本。" },
    ],
    anatomy: [
      { part: "触发器", purpose: "接收悬停或焦点。" },
      { part: "预览卡片", purpose: "展示身份或摘要。" },
    ],
    behavior: {
      model: "悬停和焦点打开，支持受控开放状态。",
      states: ["closed", "open"],
      events: ["onOpenChange"],
    },
    interaction: {
      keyboard: ["聚焦触发器打开卡片，Escape 关闭。"],
      focus: "允许进入卡片内容并在关闭后返回。",
    },
    content: {
      labels: ["预览内容与目标详情保持一致。"],
      localization: "预览内容由业务提供。",
    },
    visual: {
      sizes: ["md"],
      density: "继承密度。",
      responsive: "触屏和窄屏需要点击替代或禁用悬停预览。",
    },
    related: ["Popover", "Tooltip"],
    keywords: ["hover card", "preview", "profile", "悬停", "预览"],
    exampleIds: ["hover-card-default"],
  },
  {
    name: "DropdownMenu",
    level: "complete",
    definition: "从触发按钮展开一组命令、动作或分组操作。",
    useWhen: ["需要承载多个动作，且触发器空间受限。"],
    avoidWhen: ["用户是在选择表单值、导航页面或需要同时浏览大量说明时。"],
    alternatives: [
      { component: "Select", when: "菜单用于选择表单值。" },
      { component: "Popover", when: "内容不是命令列表。" },
    ],
    anatomy: [
      { part: "触发器", purpose: "打开动作菜单。" },
      { part: "菜单内容", purpose: "承载命令、分组和分隔线。" },
      { part: "菜单项", purpose: "执行单个命令或进入子菜单。" },
    ],
    behavior: {
      model: "受控或非受控开放状态，动作执行后关闭。",
      states: ["closed", "open", "focus"],
      events: ["onOpenChange", "onSelect"],
    },
    interaction: {
      keyboard: ["Enter/Space 打开；方向键移动；Enter 执行；Escape 关闭。"],
      focus: "打开后进入菜单项，关闭后返回触发器。",
    },
    content: {
      labels: ["菜单项使用动宾结构，危险动作必须明确。"],
      error: "动作失败通过 Toast 或 Alert 反馈。",
      localization: "内置关闭和方向语义不依赖固定语言。",
    },
    visual: {
      sizes: ["sm", "md"],
      density: "菜单项高度继承密度。",
      responsive: "碰撞检测防止溢出视口。",
    },
    related: ["ContextMenu", "Popover", "Select"],
    keywords: ["dropdown", "menu", "actions", "菜单", "更多操作"],
    exampleIds: ["dropdown-menu-default"],
  },
  {
    name: "Toast",
    level: "complete",
    definition: "短暂显示一次操作结果，并允许用户关闭或执行少量后续动作。",
    useWhen: ["操作完成或失败需要非阻塞反馈。"],
    avoidWhen: ["错误需要持续可见、或用户必须立即处理时。"],
    alternatives: [
      { component: "Alert", when: "消息需要持续显示。" },
      { component: "StatusToastStack", when: "需要同时管理多条通知。" },
    ],
    anatomy: [
      { part: "标题", purpose: "概括结果。" },
      { part: "描述", purpose: "补充影响或下一步。" },
      { part: "关闭与动作", purpose: "退出或执行后续操作。" },
    ],
    behavior: {
      model: "受控或非受控 open，按 duration 自动关闭。",
      states: ["open", "closing", "closed"],
      events: ["onOpenChange"],
    },
    interaction: {
      keyboard: ["关闭按钮可键盘激活；Escape 可关闭。"],
      focus: "不强制抢焦点，关闭后保持原页面流程。",
    },
    content: {
      labels: ["标题说明结果，描述说明原因或下一步。"],
      error: "错误 Toast 不能替代字段级错误。",
      localization: "关闭和通知名称支持本地化。",
    },
    visual: {
      sizes: ["md"],
      density: "继承密度。",
      responsive: "宽度受视口限制，不遮挡关键操作。",
    },
    related: ["StatusToastStack", "Alert"],
    keywords: ["toast", "notification", "feedback", "通知", "反馈"],
    exampleIds: ["toast-default"],
  },
  {
    name: "StatusToastStack",
    level: "complete",
    definition: "集中管理多条状态通知，支持自动关闭、暂停和进度反馈。",
    useWhen: ["多个异步任务可能同时产生成功、警告或错误反馈。"],
    avoidWhen: ["只有一条临时消息，或消息必须持续显示在页面中时。"],
    alternatives: [
      { component: "Toast", when: "只需单条通知。" },
      { component: "Alert", when: "需要持续页面级说明。" },
    ],
    anatomy: [
      { part: "通知栈", purpose: "排列多条状态通知。" },
      { part: "状态项", purpose: "承载标题、描述、动作和进度。" },
    ],
    behavior: {
      model: "由 items 驱动通知内容和关闭生命周期。",
      states: ["success", "warning", "error", "info", "paused"],
      events: ["onDismiss", "onAction"],
    },
    interaction: {
      keyboard: ["关闭和动作按钮可键盘操作。"],
      focus: "通知以状态语义播报，不连续抢夺焦点。",
    },
    content: {
      labels: ["同一栈内保持标题和描述长度可控。"],
      error: "错误通知需要给出原因和可执行下一步。",
      localization: "关闭、进度和状态名称支持本地化。",
    },
    visual: {
      sizes: ["md"],
      density: "继承密度。",
      responsive: "移动端通知栈限制宽度并允许滚动。",
    },
    related: ["Toast", "Alert"],
    keywords: ["toast stack", "notifications", "async", "通知栈", "批量反馈"],
    exampleIds: ["status-toast-stack"],
  },
  {
    name: "Alert",
    level: "complete",
    definition: "在页面或区块内持续显示重要状态、风险或说明。",
    useWhen: ["信息需要持续可见并影响用户理解或操作。"],
    avoidWhen: ["只是一次性结果反馈或与当前内容无关时。"],
    alternatives: [
      { component: "Toast", when: "反馈可以短暂出现。" },
      { component: "EmptyState", when: "需要说明没有内容及下一步。" },
    ],
    anatomy: [
      { part: "状态图标", purpose: "强化严重程度。" },
      { part: "标题", purpose: "概括状态。" },
      { part: "描述与动作", purpose: "说明原因和下一步。" },
    ],
    behavior: {
      model: "展示型状态块，可由 tone 和动作扩展。",
      states: ["info", "success", "warning", "danger"],
    },
    interaction: {
      keyboard: ["动作按钮保持键盘可达。"],
      focus: "错误警报可使用 alert 语义，但不反复抢焦点。",
    },
    content: {
      labels: ["标题说明问题，描述说明影响和行动。"],
      error: "危险状态不能只依赖颜色区分。",
      localization: "状态图标和动作文案支持本地化。",
    },
    visual: {
      sizes: ["md"],
      density: "继承密度。",
      responsive: "长文案自然换行，动作在窄屏可下移。",
    },
    related: ["Toast", "StatusToastStack"],
    keywords: ["alert", "banner", "warning", "提示", "警告"],
    exampleIds: ["alert-tones"],
  },
  {
    name: "Progress",
    level: "complete",
    definition: "表达已知总量任务的完成比例。",
    useWhen: ["任务有明确进度值，用户可以等待或判断剩余工作。"],
    avoidWhen: ["进度不可知时。"],
    alternatives: [
      { component: "Spinner", when: "任务耗时不可知，只需要活动反馈。" },
      { component: "Skeleton", when: "内容结构可预测，正在加载占位。" },
    ],
    anatomy: [
      { part: "轨道", purpose: "表示总量。" },
      { part: "进度值", purpose: "表示已完成比例。" },
      { part: "标签", purpose: "说明任务和数值。" },
    ],
    behavior: {
      model: "value 限制在 0–100，并映射为可访问 progressbar。",
      states: ["zero", "partial", "complete"],
    },
    interaction: {
      keyboard: ["Progress 本身不可交互。"],
      focus: "不进入 Tab 顺序，通过 label 说明任务。",
    },
    content: {
      labels: ["提供任务名称和数值上下文。"],
      error: "失败状态不应继续显示为普通进度。",
      localization: "百分比和任务标签支持本地化。",
    },
    visual: {
      sizes: ["sm", "md"],
      density: "高度继承密度。",
      responsive: "占满可用容器宽度，不因长标签变形。",
    },
    related: ["Spinner", "Skeleton"],
    keywords: ["progress", "percent", "loading", "进度", "百分比"],
    exampleIds: ["progress-default"],
  },
  {
    name: "Skeleton",
    level: "complete",
    definition: "在内容结构可预测时用占位块表达加载中状态。",
    useWhen: ["正在加载的内容布局可以提前预测。"],
    avoidWhen: ["错误、空数据或加载耗时很短时。"],
    alternatives: [
      { component: "Spinner", when: "无法预测内容结构。" },
      { component: "Progress", when: "需要明确完成比例。" },
    ],
    anatomy: [{ part: "占位块", purpose: "模拟即将出现的文本、头像或媒体尺寸。" }],
    behavior: {
      model: "展示型占位，不承载真实内容或业务状态。",
      states: ["loading"],
    },
    interaction: {
      keyboard: ["Skeleton 不进入焦点顺序。"],
      focus: "加载区域应通过状态文本或 aria-busy 说明。",
    },
    content: {
      labels: ["加载完成后替换为真实内容，避免残留在页面中。"],
      localization: "加载状态说明由周边区域提供。",
    },
    visual: {
      sizes: ["sm", "md", "lg"],
      density: "尺寸匹配目标内容。",
      responsive: "占位尺寸随容器变化但不引发布局跳动。",
    },
    related: ["Spinner", "Progress"],
    keywords: ["skeleton", "placeholder", "loading", "骨架屏", "加载"],
    exampleIds: ["skeleton-default"],
  },
  {
    name: "EmptyState",
    level: "complete",
    definition: "解释当前没有内容的原因，并给出下一步入口。",
    useWhen: ["集合为空、搜索无结果或功能尚未创建数据。"],
    avoidWhen: ["数据加载失败，或仍有内容但只是部分为空时。"],
    alternatives: [
      { component: "Alert", when: "空状态由错误或权限问题导致。" },
      { component: "Skeleton", when: "内容正在加载。" },
    ],
    anatomy: [
      { part: "图标", purpose: "提供低噪声识别。" },
      { part: "标题", purpose: "说明当前为空。" },
      { part: "描述与操作", purpose: "解释原因并提供下一步。" },
    ],
    behavior: {
      model: "展示型状态，可承载自定义图标、标题、描述和操作。",
      states: ["empty", "no-results", "permission"],
    },
    interaction: {
      keyboard: ["内部操作按钮保持键盘可达。"],
      focus: "空状态本身不可聚焦，不抢当前流程焦点。",
    },
    content: {
      labels: ["标题和描述区分“没有数据”和“没有匹配结果”。"],
      empty: "必须提供下一步，而不是只显示“暂无数据”。",
      error: "错误不应伪装成空状态。",
      localization: "标题、描述和操作由业务本地化。",
    },
    visual: {
      sizes: ["md"],
      density: "继承密度。",
      responsive: "在窄容器内自然换行，操作不溢出。",
    },
    related: ["Alert", "Skeleton"],
    keywords: ["empty", "no results", "blank", "空状态", "无数据"],
    exampleIds: ["empty-state-default"],
  },
];
