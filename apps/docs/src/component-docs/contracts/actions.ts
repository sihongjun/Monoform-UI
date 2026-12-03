import type { ComponentDocContract } from "./schema";

export const actionComponentContracts: ComponentDocContract[] = [
  {
    name: "IconButton",
    level: "complete",
    definition: "用图标触发紧凑操作，并通过可访问名称补偿视觉信息不足。",
    useWhen: ["操作含义稳定、周围上下文明确，且需要节省横向空间。"],
    avoidWhen: ["图标含义需要解释，或操作结果具有高风险时。"],
    alternatives: [
      { component: "Button", when: "需要可见文字以避免歧义。" },
      { component: "Tooltip", when: "图标需要短提示，但不能替代可访问名称。" },
    ],
    anatomy: [
      { part: "图标", purpose: "表达操作。" },
      { part: "可访问名称", purpose: "为图标提供明确语义。" },
    ],
    behavior: {
      model: "继承 Button 的变体、尺寸、加载和禁用契约。",
      states: ["default", "hover", "active", "focus", "loading", "disabled"],
      events: ["onClick"],
    },
    interaction: {
      keyboard: ["Enter 和 Space 触发操作。"],
      focus: "保留可见焦点环，tooltip 不得成为唯一标签。",
    },
    content: {
      labels: ["每个 IconButton 必须有简短、动作导向的 label。"],
      localization: "图标本身不本地化，可访问名称需要本地化。",
    },
    visual: {
      sizes: ["sm", "md", "lg"],
      density: "未显式 size 时继承密度。",
      responsive: "同一操作行与相邻控件保持相同外框高度。",
    },
    related: ["Button", "Tooltip"],
    keywords: ["icon button", "compact action", "图标按钮", "工具按钮"],
    exampleIds: ["icon-button-default"],
  },
  {
    name: "SegmentedControl",
    level: "complete",
    definition: "在一组互斥模式之间快速切换，并保持紧凑的单一轨道视觉。",
    useWhen: ["2–5 个互斥选项需要即时切换，且不需要面板语义。"],
    avoidWhen: ["选项会提交表单值、需要多选或需要长说明时。"],
    alternatives: [
      { component: "Tabs", when: "每个选项对应独立内容面板。" },
      { component: "RadioGroup", when: "选择是表单字段，需要标签和确认。" },
      { component: "Select", when: "选项较多或空间受限。" },
    ],
    anatomy: [
      { part: "轨道", purpose: "建立分组并承载当前选择。" },
      { part: "分段项", purpose: "提供互斥模式和按下状态。" },
    ],
    behavior: {
      model: "支持受控和非受控 value；选中项通过 aria-pressed 表达。",
      states: ["default", "selected", "focus", "disabled"],
      events: ["onValueChange"],
    },
    interaction: {
      keyboard: ["Tab 进入控件，Enter/Space 选择当前分段。"],
      focus: "每个分段保留原生按钮焦点语义。",
    },
    content: {
      labels: ["选项使用短名词或短语，并保持同一粒度。"],
      localization: "分组和选项名称由业务本地化。",
    },
    visual: {
      sizes: ["sm", "md", "lg"],
      density: "轨道和内部项必须同时响应密度。",
      responsive: "相邻分段切换必须使用同构轨道和内部项高度。",
    },
    related: ["Tabs", "RadioGroup"],
    keywords: ["segmented", "mode switch", "toggle", "分段", "切换"],
    exampleIds: ["segmented-control-default", "segmented-control-disabled"],
  },
  {
    name: "Badge",
    level: "complete",
    definition: "用紧凑的非交互标签表达状态、类别或计数。",
    useWhen: ["需要补充状态或分类，且文字本身可以独立理解。"],
    avoidWhen: ["标签是主要操作、需要多行说明或只靠颜色表达状态时。"],
    alternatives: [
      { component: "Tag", when: "标签需要移除或参与集合交互。" },
      { component: "StatusDot", when: "只需要极简状态信号。" },
    ],
    anatomy: [
      { part: "状态点", purpose: "可选的颜色与活动信号。" },
      { part: "文本", purpose: "提供可读状态名称。" },
    ],
    behavior: {
      model: "展示型组件，由 tone、dot 和 size 派生视觉。",
      states: ["neutral", "success", "warning", "danger", "info"],
    },
    interaction: {
      keyboard: ["Badge 不可交互，不进入 Tab 顺序。"],
      focus: "不抢焦点；关键状态需要在正文中重复说明。",
    },
    content: {
      labels: ["使用短状态词，不使用无法解释的缩写。"],
      localization: "颜色含义不随语言变化，文本需要本地化。",
    },
    visual: {
      sizes: ["sm", "md", "lg"],
      density: "继承密度并保持行内对齐。",
      responsive: "允许换行，不挤压主要操作。",
    },
    related: ["Tag", "StatusDot"],
    keywords: ["badge", "status", "label", "徽标", "状态"],
    exampleIds: ["badge-tones"],
  },
  {
    name: "Tag",
    level: "complete",
    definition: "表示可分类、可筛选或可移除的短标签。",
    useWhen: ["需要为内容附加多个分类值或可管理的轻量标记。"],
    avoidWhen: ["只是状态颜色或不能删除的说明文字。"],
    alternatives: [
      { component: "Badge", when: "标签只用于状态展示。" },
      { component: "TagInput", when: "用户需要输入和编辑标签集合。" },
    ],
    anatomy: [
      { part: "标签文本", purpose: "表达分类值。" },
      { part: "移除操作", purpose: "可选地从集合中删除。" },
    ],
    behavior: {
      model: "支持 tone；交互和移除能力由 onRemove 是否存在决定。",
      states: ["default", "removable", "disabled"],
      events: ["onRemove"],
    },
    interaction: {
      keyboard: ["移除按钮可通过键盘激活。"],
      focus: "文本不聚焦，移除操作单独进入焦点顺序。",
    },
    content: {
      labels: ["每个标签只表达一个分类值。"],
      localization: "分类值和移除说明需要本地化。",
    },
    visual: {
      sizes: ["sm", "md", "lg"],
      density: "继承密度。",
      responsive: "标签集合自动换行。",
    },
    related: ["Badge", "TagInput"],
    keywords: ["tag", "chip", "filter", "标签", "分类"],
    exampleIds: ["tag-default"],
  },
  {
    name: "Avatar",
    level: "complete",
    definition: "用图片、首字母或回退标记表示个人或系统身份。",
    useWhen: ["需要快速识别用户、团队或智能体身份。"],
    avoidWhen: ["身份不是任务关键信息，或图片失败后无法提供姓名时。"],
    alternatives: [
      { component: "AvatarGroup", when: "需要同时展示多个身份。" },
      { component: "StatusDot", when: "只需表达状态。" },
    ],
    anatomy: [
      { part: "图片或回退", purpose: "提供身份识别。" },
      { part: "状态标记", purpose: "可选地显示在线、忙碌或离线。" },
    ],
    behavior: {
      model: "图片失败时回退到 fallback；status 派生状态指示。",
      states: ["image", "fallback", "online", "busy", "offline"],
    },
    interaction: {
      keyboard: ["Avatar 本身不可交互。"],
      focus: "不抢焦点；可点击身份应包裹 Link 或 Button。",
    },
    content: {
      labels: ["图片 alt 或 fallback 必须提供可识别身份。"],
      localization: "状态文字由相邻可见标签或可访问名称提供。",
    },
    visual: {
      sizes: ["sm", "md", "lg"],
      density: "继承密度。",
      responsive: "头像尺寸保持稳定，避免文字布局推动变形。",
    },
    related: ["AvatarGroup", "StatusDot"],
    keywords: ["avatar", "identity", "user", "头像", "身份"],
    exampleIds: ["avatar-fallback"],
  },
];
