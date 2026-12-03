import type { ComponentDocContract } from "./schema";

function foundationContract(
  contract: Omit<
    ComponentDocContract,
    "level" | "alternatives" | "anatomy" | "behavior" | "interaction"
  > & {
    anatomy?: ComponentDocContract["anatomy"];
    behavior?: ComponentDocContract["behavior"];
    interaction?: ComponentDocContract["interaction"];
    alternatives?: ComponentDocContract["alternatives"];
  },
): ComponentDocContract {
  return {
    level: "reference",
    alternatives: contract.alternatives ?? [],
    anatomy: contract.anatomy ?? [
      { part: "Render surface", purpose: contract.definition },
    ],
    behavior: contract.behavior ?? {
      model: "展示型基础原语，不维护交互状态。",
      states: ["default"],
    },
    interaction: contract.interaction ?? {
      keyboard: ["不新增键盘操作。"],
      focus: "不主动获取焦点。",
    },
    ...contract,
  };
}

export const foundationComponentContracts: ComponentDocContract[] = [
  foundationContract({
    name: "ThemeProvider",
    definition: "在应用边界提供明暗主题、品牌色系、密度、语言和设计令牌上下文。",
    useWhen: ["产品根节点需要统一明暗模式、品牌色系、语言和密度。"],
    avoidWhen: ["组件库内部子组件试图创建竞争主题边界时。"],
    alternatives: [{ component: "LocaleProvider", when: "只需要语言覆盖。" }],
    anatomy: [
      {
        part: "Theme context",
        purpose: "提供 mode、resolvedMode、density 和 colorScheme。",
      },
      { part: "Locale context", purpose: "为组件提供默认文案和格式化。" },
    ],
    behavior: {
      model: "上下文根解析 system 主题并向下传递中性表面、品牌色系和密度令牌。",
      states: [
        "light",
        "dark",
        "system",
        "comfortable",
        "compact",
        "ember",
        "cobalt",
        "jade",
        "magenta",
        "olive",
      ],
    },
    interaction: {
      keyboard: ["Provider 本身不新增键盘操作。"],
      focus: "不改变宿主焦点顺序。",
    },
    related: ["LocaleProvider", "useTheme"],
    keywords: ["theme", "provider", "density", "color scheme", "主题", "密度", "配色"],
    exampleIds: ["theme-provider-default"],
  }),
  foundationContract({
    name: "LocaleProvider",
    definition: "为组件默认文案、日期和数字格式提供语言上下文。",
    useWhen: ["产品需要统一本地化或局部覆盖组件文案。"],
    avoidWhen: ["单次显式 aria-label 已满足局部覆盖需求时。"],
    alternatives: [
      { component: "ThemeProvider", when: "需要同时提供主题与语言上下文。" },
    ],
    anatomy: [
      { part: "Locale context", purpose: "提供 locale、messages 和格式化方法。" },
    ],
    behavior: {
      model: "合并默认语言包与局部 overrides。",
      states: ["zh-CN", "en-US", "custom"],
    },
    interaction: {
      keyboard: ["Provider 本身不新增键盘操作。"],
      focus: "不改变焦点。",
    },
    related: ["ThemeProvider", "useLocale"],
    keywords: ["locale", "i18n", "language", "语言", "本地化"],
    exampleIds: ["locale-provider"],
  }),
  foundationContract({
    name: "Stack",
    definition: "使用统一间距令牌沿单轴排列内容。",
    useWhen: ["需要稳定的纵向或横向间距，而不引入具体表面。"],
    avoidWhen: ["需要二维布局或响应式列轨道时。"],
    alternatives: [{ component: "Grid", when: "需要二维布局。" }],
    anatomy: [{ part: "Flex container", purpose: "控制方向、间距和对齐。" }],
    behavior: {
      model: "由 direction、gap、align、justify 和 wrap 派生 flex 布局。",
      states: ["row", "column", "wrap"],
    },
    interaction: {
      keyboard: ["Stack 本身不新增键盘操作。"],
      focus: "不改变子元素焦点顺序。",
    },
    related: ["Grid", "Container"],
    keywords: ["stack", "layout", "spacing", "堆叠", "布局"],
    exampleIds: ["stack-default"],
  }),
  foundationContract({
    name: "Grid",
    definition: "使用响应式列轨道组织二维内容。",
    useWhen: ["需要稳定列数、响应式间距或卡片网格。"],
    avoidWhen: ["只是单轴排列时。"],
    alternatives: [{ component: "Stack", when: "只需要单轴间距。" }],
    anatomy: [{ part: "Grid container", purpose: "定义列和间距。" }],
    behavior: {
      model: "由 columns、gap 和 align 派生 CSS Grid。",
      states: ["fixed", "responsive"],
    },
    interaction: {
      keyboard: ["Grid 本身不新增键盘操作。"],
      focus: "按 DOM 顺序保留子元素焦点。",
    },
    related: ["Stack", "Container"],
    keywords: ["grid", "layout", "columns", "网格", "布局"],
    exampleIds: ["grid-default"],
  }),
  foundationContract({
    name: "Container",
    definition: "限制内容最大宽度并提供一致水平留白。",
    useWhen: ["页面或内容区域需要统一阅读宽度。"],
    avoidWhen: ["内容应全宽铺满工作区时。"],
    alternatives: [{ component: "Stack", when: "只需要布局间距。" }],
    anatomy: [{ part: "Width container", purpose: "限制最大宽度并居中。" }],
    behavior: {
      model: "size 选择预设最大宽度。",
      states: ["sm", "md", "lg", "xl"],
    },
    interaction: {
      keyboard: ["Container 不新增键盘操作。"],
      focus: "不改变焦点。",
    },
    related: ["Stack", "Grid"],
    keywords: ["container", "width", "layout", "容器", "宽度"],
    exampleIds: ["container-default"],
  }),
  foundationContract({
    name: "Text",
    definition: "应用统一字号、语气和语义元素渲染正文。",
    useWhen: ["需要一致正文层级和语义标签。"],
    avoidWhen: ["标题语义明确时。"],
    alternatives: [{ component: "Heading", when: "内容属于标题层级。" }],
    anatomy: [{ part: "Semantic text", purpose: "承载正文并应用 typography token。" }],
    behavior: {
      model: "由 as、size、tone 和 weight 派生语义与视觉。",
      states: ["xs", "sm", "md", "lg"],
    },
    interaction: {
      keyboard: ["Text 不新增键盘操作。"],
      focus: "不改变焦点。",
    },
    related: ["Heading", "Code"],
    keywords: ["text", "typography", "paragraph", "文本", "正文"],
    exampleIds: ["text-tones"],
  }),
  foundationContract({
    name: "Prose",
    definition: "为长文内容提供统一段落、标题、列表、引用和代码块排版节奏。",
    useWhen: ["页面需要连续正文、文档说明或较长帮助内容。"],
    avoidWhen: ["只是表单标签、短状态或数据摘要时。"],
    alternatives: [{ component: "Text", when: "内容只是短文本，不需要完整文章节奏。" }],
    anatomy: [
      { part: "阅读宽度", purpose: "约束长文行宽。" },
      { part: "内容节奏", purpose: "统一段落、标题、列表、引用和代码块间距。" },
    ],
    behavior: {
      model: "size 控制基础字号；indent 控制段落首行缩进。",
      states: ["sm", "md", "indent"],
    },
    interaction: {
      keyboard: ["Prose 不新增键盘操作。"],
      focus: "不改变正文内链接和控件焦点。",
    },
    content: {
      labels: ["长文默认使用零缩进；需要文章式排版时显式开启 indent。"],
      localization: "字体栈和行高继承 LocaleProvider 与 ThemeProvider。",
    },
    visual: {
      sizes: ["sm", "md"],
      density: "正文默认使用 prose line-height，不受控件密度压缩。",
      responsive: "最大阅读宽度随容器收缩，代码块在容器内横向滚动。",
    },
    related: ["Text", "Heading", "Code"],
    keywords: ["prose", "article", "paragraph", "正文", "长文", "排版"],
    exampleIds: ["prose-default"],
  }),
  foundationContract({
    name: "Heading",
    definition: "使用语义标题元素表达页面或区块层级。",
    useWhen: ["需要 h1–h6 语义和统一标题样式。"],
    avoidWhen: ["只是强调正文文字时。"],
    alternatives: [{ component: "Text", when: "内容不是标题层级。" }],
    anatomy: [{ part: "Heading element", purpose: "提供语义标题和视觉比例。" }],
    behavior: {
      model: "由 as 和 size 分离语义层级与视觉尺寸。",
      states: ["h1", "h2", "h3", "h4", "h5", "h6"],
    },
    interaction: {
      keyboard: ["Heading 不新增键盘操作。"],
      focus: "不主动聚焦。",
    },
    related: ["Text"],
    keywords: ["heading", "title", "semantic", "标题", "层级"],
    exampleIds: ["heading-scale"],
  }),
  foundationContract({
    name: "Link",
    definition: "表示可导航资源，并安全处理外部链接。",
    useWhen: ["点击后会导航到 URL 或路由。"],
    avoidWhen: ["操作会修改当前页面状态时。"],
    alternatives: [{ component: "Button", when: "执行动作而非导航。" }],
    anatomy: [{ part: "Anchor", purpose: "提供原生链接语义。" }],
    behavior: {
      model: "继承原生 anchor，外部 _blank 自动补充安全 rel。",
      states: ["default", "visited", "focus"],
    },
    interaction: {
      keyboard: ["Enter 激活链接。"],
      focus: "保留可见焦点。",
    },
    related: ["Button", "BreadcrumbLink"],
    keywords: ["link", "href", "navigation", "链接", "导航"],
    exampleIds: ["link-default"],
  }),
  foundationContract({
    name: "Icon",
    definition: "统一 Lucide 图标的尺寸、描边和无障碍语义。",
    useWhen: ["需要在文本、按钮或数据模块中展示有语义或装饰性的图标。"],
    avoidWhen: ["图标本身是主要操作时，应使用 IconButton。"],
    alternatives: [{ component: "IconButton", when: "图标需要独立承担点击操作。" }],
    anatomy: [
      { part: "SVG icon", purpose: "按标准尺寸和描边渲染 Lucide 图标。" },
      { part: "语义层", purpose: "根据 label 决定 img 或装饰性图标语义。" },
    ],
    behavior: {
      model: "size 选择 xs 到 xl；无 label 时自动作为装饰性图标隐藏。",
      states: ["xs", "sm", "md", "lg", "xl", "decorative", "labeled"],
    },
    interaction: {
      keyboard: ["Icon 本身不可交互。"],
      focus: "不进入焦点顺序，操作必须由 Button 或 IconButton 承担。",
    },
    content: {
      labels: ["表达独立含义时必须提供 label；纯装饰图标不进入辅助技术。"],
    },
    visual: {
      sizes: ["xs", "sm", "md", "lg", "xl"],
      density: "图标尺寸默认不随密度变化，行内图标保持垂直居中。",
      responsive: "使用 CSS 尺寸 token，不按视口宽度缩放。",
    },
    related: ["IconButton", "Text"],
    keywords: ["icon", "lucide", "stroke", "图标", "尺寸"],
    exampleIds: ["icon-sizes"],
  }),
  foundationContract({
    name: "Separator",
    definition: "使用方向性分隔线建立低噪声内容边界。",
    useWhen: ["需要在不增加表面层级的情况下分隔内容。"],
    avoidWhen: ["需要真实容器层级或卡片边界时。"],
    alternatives: [{ component: "Card", when: "需要完整表面边界。" }],
    anatomy: [{ part: "Separator line", purpose: "表达水平或垂直分隔。" }],
    behavior: {
      model: "由 orientation 派生尺寸和 aria-orientation。",
      states: ["horizontal", "vertical"],
    },
    interaction: {
      keyboard: ["Separator 不进入焦点顺序。"],
      focus: "不抢焦点。",
    },
    related: ["Card", "Stack"],
    keywords: ["separator", "divider", "line", "分隔线"],
    exampleIds: ["separator-default"],
  }),
  foundationContract({
    name: "AspectRatio",
    definition: "为媒体或预览区域维持稳定宽高比。",
    useWhen: ["内容加载前后必须保持固定视觉比例。"],
    avoidWhen: ["高度应由内容自然决定时。"],
    alternatives: [{ component: "Container", when: "只需宽度约束。" }],
    anatomy: [{ part: "Ratio box", purpose: "约束子内容宽高比。" }],
    behavior: {
      model: "ratio 控制 CSS aspect-ratio。",
      states: ["default"],
    },
    interaction: {
      keyboard: ["AspectRatio 不新增键盘操作。"],
      focus: "不改变焦点。",
    },
    related: ["MediaBackdrop", "ImageGeneration"],
    keywords: ["aspect ratio", "media", "ratio", "比例", "媒体"],
    exampleIds: ["aspect-ratio-default"],
  }),
  foundationContract({
    name: "Code",
    definition: "以内联代码样式展示短代码、标识符或命令。",
    useWhen: ["正文中需要强调代码语法。"],
    avoidWhen: ["展示多行代码块或需要语法高亮时。"],
    alternatives: [{ component: "Text", when: "内容不是代码。" }],
    anatomy: [{ part: "Inline code", purpose: "提供等宽视觉与语义。" }],
    behavior: {
      model: "展示型内联元素。",
      states: ["default"],
    },
    interaction: {
      keyboard: ["Code 不新增键盘操作。"],
      focus: "不抢焦点。",
    },
    related: ["Kbd", "Text"],
    keywords: ["code", "inline", "monospace", "代码", "等宽"],
    exampleIds: ["code-inline"],
  }),
  foundationContract({
    name: "Kbd",
    definition: "表示键盘按键、快捷键或键位组合。",
    useWhen: ["需要向用户展示键盘操作提示。"],
    avoidWhen: ["文本只是普通缩写或状态。"],
    alternatives: [{ component: "Code", when: "内容是代码而非按键。" }],
    anatomy: [{ part: "Key cap", purpose: "表达单个键位。" }],
    behavior: {
      model: "展示型键盘标签。",
      states: ["default"],
    },
    interaction: {
      keyboard: ["Kbd 只描述键盘行为，本身不可交互。"],
      focus: "不抢焦点。",
    },
    related: ["Code", "Tooltip"],
    keywords: ["kbd", "shortcut", "key", "快捷键", "按键"],
    exampleIds: ["kbd-default"],
  }),
  foundationContract({
    name: "Backdrop",
    definition: "为工作区或展示区域提供受控 Ambient Material 背景。",
    useWhen: ["需要为 AI 输入、展示或空间层级建立低幅背景。"],
    avoidWhen: ["表格、表单或长文本区域需要保持完全安静时。"],
    alternatives: [{ component: "Surface", when: "需要面板材质而非背景。" }],
    anatomy: [
      { part: "Background field", purpose: "绘制 ambient、grid 或 grain。" },
      { part: "Content layer", purpose: "保持前景内容可交互。" },
    ],
    behavior: {
      model: "preset、intensity 和 motion 控制背景；Reduced Motion 下静止。",
      states: ["none", "ambient", "grid", "grain", "static", "drift"],
    },
    interaction: {
      keyboard: ["背景不新增键盘操作。"],
      focus: "背景不得阻挡焦点或指针交互。",
    },
    related: ["Surface", "MediaBackdrop"],
    keywords: ["backdrop", "ambient", "grid", "background", "背景"],
    exampleIds: ["backdrop-presets"],
  }),
  foundationContract({
    name: "Surface",
    definition: "提供 plain、raised 或被严格限制的 glass 面板材质。",
    useWhen: ["需要比 Card 更轻的面板、导航层或浮层材质。"],
    avoidWhen: ["需要标准任务 Card 边框时。"],
    alternatives: [{ component: "Card", when: "内容代表一个主要任务边界。" }],
    anatomy: [
      { part: "Surface shell", purpose: "提供材质、边框和背景。" },
      { part: "Content", purpose: "承载面板内容。" },
    ],
    behavior: {
      model: "preset 控制材质强度；glass 仅限导航、浮层和展示。",
      states: ["plain", "raised", "glass"],
    },
    interaction: {
      keyboard: ["Surface 不新增键盘操作。"],
      focus: "不改变内部焦点顺序。",
    },
    related: ["Card", "Backdrop"],
    keywords: ["surface", "panel", "material", "表面", "面板"],
    exampleIds: ["surface-presets"],
  }),
  foundationContract({
    name: "MediaBackdrop",
    definition: "使用真实产品媒体或品牌资产建立内容背景。",
    useWhen: ["媒体能直接表达产品、地点或对象。"],
    avoidWhen: ["用通用科技插画或模糊图代替真实信息时。"],
    alternatives: [{ component: "Backdrop", when: "只需要结构或环境背景。" }],
    anatomy: [
      { part: "Media layer", purpose: "显示真实图片或媒体。" },
      { part: "Content layer", purpose: "保证前景内容可读。" },
    ],
    behavior: {
      model: "媒体铺底并按强度、遮罩和内容层呈现。",
      states: ["image", "video", "fallback"],
    },
    interaction: {
      keyboard: ["背景媒体不新增键盘操作。"],
      focus: "媒体不得阻挡前景焦点。",
    },
    related: ["Backdrop", "Surface", "AspectRatio"],
    keywords: ["media", "image", "product", "媒体", "产品图"],
    exampleIds: ["media-backdrop-default"],
  }),
];
