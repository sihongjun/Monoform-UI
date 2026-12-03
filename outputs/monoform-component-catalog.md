# Monoform UI 组件库建设清单

## 1. 建设基线

- 目标：面向企业后台与 AI Agent 产品的公开发布 React 组件库。
- 技术基线：React 18/19、TypeScript、Radix Primitives、CSS Variables、CSS Modules、TanStack Table/Virtual。
- 主题基线：Light / Dark / System；`comfortable` 与 `compact` 两种密度。
- 响应式基线：从 360px 到宽屏完整可用；复杂数据在移动端转换为卡片和详情抽屉。
- 质量基线：WCAG 2.2 AA、键盘操作、屏幕阅读器、Reduced Motion、SSR 安全。
- 优先级：`P0` 为基础闭环，`P1` 为完整业务能力，`P2` 为增强与高级场景。
- 状态：本清单同时包含已实现组件与路线图目标，不代表所有条目均已发布。

> 当前版本为 `0.2.0-beta.0`。根入口保持 207 个运行时公开导出；`core`、`ai`、`data`、`effects` 和 `catalog` 提供独立子路径。组件支持统一的 `ControlSize`、`SurfaceSize` 和显式尺寸优先规则；Tier A 组件拥有独立 Playground、尺寸/状态/响应式矩阵、主要 Props 和 Do/Don't。

## 1.1 当前信息架构

| 一级分类 | 说明 | 成熟度 |
|---|---|---|
| 基础 Foundation | 主题、语言、布局、排版和语义原语 | Stable |
| 输入与表单 Forms | 文本、选择、日期、上传和字段关系 | Stable / Beta |
| 操作与展示 Actions & Display | 操作、状态、身份、卡片和基础展示 | Stable |
| 导航 Navigation | 页面、产品、命令和层级导航 | Stable / Beta |
| 浮层与反馈 Layers & Feedback | 模态、非模态浮层、加载、错误和空状态 | Stable |
| 数据 Data | 表格、筛选、列设置、保存视图和层级数据 | Beta |
| AI 与 Agent | 智能体输入、消息、推理、工具调用和引用 | Beta |
| 视觉动效 Visual Effects | 边框、状态球、语音、金属和图像效果 | Experimental |
| 页面模式 Patterns | 应用外壳、页面头部和业务组合 | Beta |
| 工具 Utilities | Hooks、Portal、视觉隐藏与样式工具 | Stable |

`@monoform-ui/react/catalog` 提供逐组件分类、成熟度和类型元数据。复合子组件继承主组件的成熟度，不计入“主组件”数量。

## 2. 总量概览

| 分类 | 数量 | 核心目标 | 批次 |
|---|---:|---|---|
| 基础与布局 | 18 | 令牌、主题、排版和页面骨架 | P0 |
| 操作与基础展示 | 15 | 高频操作、标签、头像和指标 | P0/P1 |
| 表单与输入 | 33 | 覆盖后台配置、筛选和编辑 | P0/P1/P2 |
| 导航 | 12 | 页面、命令和层级导航 | P0/P1/P2 |
| 浮层 | 11 | 非页面级内容与操作 | P0/P1 |
| 反馈 | 10 | 加载、错误、空数据和结果反馈 | P0/P1 |
| 数据与内容 | 18 | 表格、完整数据网格和内容组织 | P0/P1/P2 |
| AI 交互 | 15 | Agent 状态、对话和生成式界面 | P1 |
| 业务模式 | 12 | 可复用的中后台页面模式 | P2 |
| **路线图主组件目标** | **144** | 非当前发布承诺 |  |
| Hooks / 内部原语 | 10 | 主题、状态与可访问性基础能力 | P0/P1 |

## 3. 基础与布局

| ID | 组件 | 用途 | 优先级 |
|---|---|---|---|
| F01 | ThemeProvider | Light/Dark/System 主题和品牌变量注入 | P0 |
| F02 | DensityProvider | Comfortable/Compact 密度切换 | P0 |
| F03 | DirectionProvider | LTR/RTL 方向与逻辑属性上下文 | P2 |
| F04 | AppShell | 顶栏、侧栏和内容区应用骨架 | P0 |
| F05 | Box | 基础样式与语义元素容器 | P0 |
| F06 | Stack | 单轴间距与对齐布局 | P0 |
| F07 | Grid | 二维网格和响应式列布局 | P0 |
| F08 | Container | 页面内容宽度和留白约束 | P0 |
| F09 | AspectRatio | 固定比例媒体与内容容器 | P1 |
| F10 | Separator | 内容分组分隔线 | P0 |
| F11 | ScrollArea | 主题化滚动区域和控制点 | P1 |
| F12 | VisuallyHidden | 仅屏幕阅读器可见内容 | P0 |
| F13 | Text | 正文、说明和状态文本 | P0 |
| F14 | Heading | 页面与区块标题层级 | P0 |
| F15 | Code | 内联代码和代码片段 | P1 |
| F16 | Kbd | 键盘快捷键展示 | P1 |
| F17 | Link | 站内、站外与禁用链接 | P0 |
| F18 | Portal | 浮层和全屏内容挂载 | P0 |

## 4. 操作与基础展示

| ID | 组件 | 用途 | 优先级 |
|---|---|---|---|
| A01 | Button | 主要、次要、幽灵和危险操作 | P0 |
| A02 | IconButton | 紧凑图标操作与触控目标 | P0 |
| A03 | ButtonGroup | 相关操作的组合与分段 | P1 |
| A04 | SplitButton | 主操作与附加动作菜单 | P1 |
| A05 | Toggle | 单按钮开关状态 | P1 |
| A06 | ToggleGroup | 单/多选按钮组 | P1 |
| A07 | SegmentedControl | 视图和模式切换 | P0 |
| A08 | Badge | 短状态、计数和分类标记 | P0 |
| A09 | Tag | 可关闭、可选择的内容标签 | P0 |
| A10 | Avatar | 用户、团队和实体头像 | P0 |
| A11 | AvatarGroup | 多人头像堆叠和溢出 | P1 |
| A12 | Card | 内容、操作和导航容器 | P0 |
| A13 | Statistic | 数值、趋势和单位展示 | P1 |
| A14 | StatusDot | 在线、处理和异常状态点 | P0 |
| A15 | CopyButton | 文本、链接和凭证复制 | P1 |

## 5. 表单与输入

| ID | 组件 | 用途 | 优先级 |
|---|---|---|---|
| I01 | Form | 表单状态、提交和校验容器 | P0 |
| I02 | FormField | 标签、帮助、错误和控件的组合 | P0 |
| I03 | FieldLabel | 表单标签、必填和说明关系 | P0 |
| I04 | FieldDescription | 字段帮助文本 | P0 |
| I05 | FieldError | 字段级错误与纠正提示 | P0 |
| I06 | Input | 单行文本输入 | P0 |
| I07 | Textarea | 多行文本输入与计数 | P0 |
| I08 | NumberInput | 数值、步进、范围和格式化 | P1 |
| I09 | PasswordInput | 密码输入与显隐控制 | P1 |
| I10 | SearchInput | 搜索、清空和快捷操作 | P0 |
| I11 | InputGroup | 前后缀、按钮和附加操作组合 | P1 |
| I12 | Checkbox | 单个布尔选项 | P0 |
| I13 | CheckboxGroup | 多项选择和全选关系 | P0 |
| I14 | RadioGroup | 互斥单选 | P0 |
| I15 | RadioCard | 带标题和说明的卡片单选 | P1 |
| I16 | Switch | 即时生效的设置开关 | P0 |
| I17 | Slider | 单值范围和实时反馈 | P1 |
| I18 | RangeSlider | 区间选择 | P1 |
| I19 | Select | 单值下拉选择 | P0 |
| I20 | MultiSelect | 多值选择与标签展示 | P0 |
| I21 | Combobox | 可搜索、可组合的选择控件 | P0 |
| I22 | Autocomplete | 自由文本与候选建议 | P1 |
| I23 | TreeSelect | 层级数据选择 | P1 |
| I24 | TagInput | 多标签录入和去重 | P1 |
| I25 | Calendar | 月、周和日期选择基础 | P1 |
| I26 | DatePicker | 单日期选择 | P1 |
| I27 | DateRangePicker | 日期区间和预设范围 | P1 |
| I28 | TimePicker | 时间与时间段选择 | P2 |
| I29 | Upload | 文件选择、上传、重试和进度 | P1 |
| I30 | FileInput | 原生文件选择的统一封装 | P1 |
| I31 | ColorPicker | 颜色、透明度和预设选择 | P2 |
| I32 | OTPInput | 验证码和分段字符输入 | P2 |
| I33 | Rating | 星级和满意度选择 | P2 |

## 6. 导航

| ID | 组件 | 用途 | 优先级 |
|---|---|---|---|
| N01 | Tabs | 同层内容视图切换 | P0 |
| N02 | Breadcrumb | 页面层级和返回路径 | P0 |
| N03 | Pagination | 页码、页大小和快速跳转 | P0 |
| N04 | Stepper | 分步流程与当前进度 | P1 |
| N05 | Sidebar | 产品主导航与折叠状态 | P0 |
| N06 | PrimaryNavigation | 窄图标栏与两级导航布局 | P0 |
| N07 | NavMenu | 分组、层级和当前项导航 | P0 |
| N08 | NavigationMenu | 顶部产品级导航与浮层 | P1 |
| N09 | Toolbar | 页面级操作和筛选工具组 | P0 |
| N10 | CommandPalette | 全局搜索、命令和快捷键入口 | P1 |
| N11 | Anchor | 长页面目录和滚动定位 | P2 |
| N12 | BackToTop | 长内容快速返回顶部 | P2 |
| N13 | SkipLink | 键盘用户跳过导航直达正文 | P0 |

## 7. 浮层

| ID | 组件 | 用途 | 优先级 |
|---|---|---|---|
| O01 | Dialog | 标准模态内容和任务 | P0 |
| O02 | AlertDialog | 高风险操作确认 | P0 |
| O03 | Drawer | 侧边详情、筛选和编辑任务 | P0 |
| O04 | Popover | 锚点附近的轻量交互内容 | P0 |
| O05 | HoverCard | 悬停或聚焦时的上下文预览 | P1 |
| O06 | Tooltip | 简短说明和快捷键提示 | P0 |
| O07 | DropdownMenu | 操作、选择和分组菜单 | P0 |
| O08 | ContextMenu | 右键或长按操作 | P1 |
| O09 | Menubar | 桌面应用式菜单栏 | P2 |
| O10 | Toast | 非阻塞操作结果和撤销 | P0 |
| O11 | ImagePreview | 图片、附件和媒体预览 | P1 |

## 8. 反馈

| ID | 组件 | 用途 | 优先级 |
|---|---|---|---|
| C01 | Alert | 页面内提示、警告和错误 | P0 |
| C02 | Banner | 产品级公告和持续状态 | P1 |
| C03 | Progress | 确定性任务进度 | P0 |
| C04 | Meter | 容量、配额和阈值展示 | P1 |
| C05 | Spinner | 通用加载状态 | P0 |
| C06 | LoadingOverlay | 阻止重复操作的任务遮罩 | P1 |
| C07 | Skeleton | 内容结构加载占位 | P0 |
| C08 | EmptyState | 无数据与首次使用引导 | P0 |
| C09 | ErrorState | 可重试的页面或区块错误 | P0 |
| C10 | Result | 成功、失败和完成结果页 | P1 |
| C11 | StatusToastStack | 多语义状态通知堆栈、自动消失和进度反馈 | P1 |

## 9. 数据与内容

| ID | 组件 | 用途 | 优先级 |
|---|---|---|---|
| D01 | List | 基础列表和行内容 | P0 |
| D02 | VirtualList | 长列表虚拟滚动 | P1 |
| D03 | Table | 语义化静态数据表 | P0 |
| D04 | DataGrid | 完整企业数据网格 | P1 |
| D05 | DataGridToolbar | 搜索、筛选、列和批量操作入口 | P1 |
| D06 | FilterBar | 已选筛选条件和快捷清除 | P1 |
| D07 | FilterBuilder | 多字段、多条件筛选构建 | P1 |
| D08 | ColumnVisibilityMenu | 列显示与隐藏 | P1 |
| D09 | ColumnSettings | 列顺序、固定、宽度和恢复默认 | P1 |
| D10 | SavedViews | 表格视图保存、切换和共享 | P2 |
| D11 | BulkActionBar | 选中行后的批量操作 | P1 |
| D12 | RowDetailPanel | 移动端行详情与完整字段 | P1 |
| D13 | TreeView | 层级数据浏览与选择 | P1 |
| D14 | Transfer | 两组数据之间的迁移 | P2 |
| D15 | Accordion | 多区块渐进披露 | P1 |
| D16 | Collapsible | 单区块展开与收起 | P0 |
| D17 | Timeline | 事件、审批和变更记录 | P1 |
| D18 | DescriptionList | 详情页字段与值布局 | P0 |

## 10. AI 交互

| ID | 组件 | 用途 | 优先级 |
|---|---|---|---|
| AI01 | AIStatusOrb | 点阵动画与 Agent 生命周期状态 | P1 |
| AI02 | AIStatusPill | 内联状态胶囊和动态文案 | P1 |
| AI03 | StreamingText | 流式文本、光标和中断状态 | P1 |
| AI04 | AgentInput / PromptInput | 多行提示、模型与参数选择、附件、快捷操作和结构化提交 | P1 |
| AI05 | ChatThread | 消息列表、自动滚动和分组 | P1 |
| AI06 | ChatMessage | 用户、助手和系统消息 | P1 |
| AI07 | MessageActions | 复制、重试、反馈和分支 | P1 |
| AI08 | AttachmentList | 文件、图片、引用和上传状态 | P1 |
| AI09 | Citation | 来源引用和原文定位 | P1 |
| AI10 | ReasoningPanel | 推理摘要、折叠和实时状态 | P1 |
| AI11 | ToolCall | 工具名称、参数、权限和执行状态 | P1 |
| AI12 | ToolResult | 工具输出、错误和重试 | P1 |
| AI13 | SuggestionList | 后续问题和快捷提示 | P1 |
| AI14 | ModelSelector | 模型、能力和费用选择 | P2 |
| AI15 | ContextMeter | 上下文、Token 和配额使用量 | P2 |

## 11. 业务模式

| ID | 组合 | 说明 | 优先级 |
|---|---|---|---|
| P01 | PageHeader | 标题、面包屑、状态和页面操作 | P1 |
| P02 | PageLayout | 页面级宽度、操作区和内容分区 | P1 |
| P03 | SettingsSection | 设置项、说明和保存反馈 | P1 |
| P04 | FormSection | 表单分组、字段和提交操作 | P1 |
| P05 | ConfirmDialog | 通用确认流程 | P1 |
| P06 | DeleteDialog | 删除影响说明和二次确认 | P1 |
| P07 | FilterTablePage | 筛选、表格、分页和批量操作 | P2 |
| P08 | DetailPage | 标题、描述列表、时间线和操作 | P2 |
| P09 | CrudDrawer | 新建、查看和编辑抽屉 | P2 |
| P10 | ActivityFeed | 审计、评论和系统事件流 | P2 |
| P11 | OnboardingChecklist | 首次使用任务和完成进度 | P2 |
| P12 | ErrorBoundary | 区块级 React 错误隔离与恢复 | P1 |

## 12. Hooks 与底层原语

| ID | 名称 | 用途 | 优先级 |
|---|---|---|---|
| U01 | useTheme | 读取主题与切换主题 | P0 |
| U02 | useDensity | 读取和覆盖当前密度 | P0 |
| U03 | useControllableState | 统一受控与非受控状态 | P0 |
| U04 | useMediaQuery | 响应式断点和用户偏好 | P0 |
| U05 | useReducedMotion | 检测减少动态效果偏好 | P0 |
| U06 | useFocusReturn | 浮层关闭后的焦点恢复 | P0 |
| U07 | useDismiss | Escape、外部点击和关闭条件 | P0 |
| U08 | FocusScope | 模态区域焦点约束 | P0 |
| U09 | Presence | 退出动画期间的节点保留 | P1 |
| U10 | DismissableLayer | 多层浮层和嵌套关闭管理 | P0 |

## 12.1 Libraries.dev 动效集成

| ID | 组件 | 能力 | 状态 |
|---|---|---|---|
| FX01 | BorderBeam | 旋转边框、底边光束、内外脉冲及多套配色 | 已实现 |
| FX02 | ThinkingOrb | 工作、搜索、求解、聆听、连接、规划、生成、思考、塑形 9 种状态 | 已实现 |
| FX03 | VoiceBeam | 麦克风流或手动音量驱动、处理态、三种宿主尺寸 | 已实现 |
| FX04 | VoiceRing | 环形与单色双环、情绪色彩、声源方向和手动音量 | 已实现 |
| FX05 | BotAvatar | 18 种形象、毛绒与塑料材质、空闲/工作/休眠状态 | 已实现 |
| FX06 | MetalFx / MetalText / MetalBadge | WebGL2 液态金属按钮、圆形操作、文字与徽标 | 已实现 |
| FX07 | ImageGeneration | 像素马赛克加载、图像揭示、隐藏、重新生成及静态预览降级 | 已实现 |
| FX08 | useMicrophone / useVoiceRingMicrophone | 麦克风权限、启动、停止及错误状态 | 已实现 |

## 13. 单组件交付标准

每个版本为 `Ready` 的组件必须同时满足：

- 有稳定的 TypeScript API、类型导出和变更说明。
- 支持明暗主题、两种密度、360/768/1024px 视口。
- 具备正常、悬停、聚焦、按下、禁用、错误、加载和空状态。
- 可使用键盘完成全部操作，具有正确的 ARIA 关系和焦点管理。
- 通过 axe 自动检查，没有严重或关键可访问性问题。
- 有中文说明、英文 API、可运行示例和正反使用指南。
- 有 Vitest 行为测试；复杂交互增加 Playwright 测试和视觉回归。
- 不依赖全局 CSS，不泄漏内部 DOM 结构，不只靠颜色表达状态。
- 通过 `npm pack` 后的 ESM、CJS、类型和 SSR 消费测试。

## 14. 完整数据网格专项

`DataGrid<T>` 必须覆盖以下能力，相关工具栏组件不得另起状态模型：

- 客户端与服务端排序、筛选、分页。
- 多字段筛选、组合条件、筛选持久化和快速清除。
- 行选择、全选、跨页选择和批量操作。
- 列宽调整、列重排、固定列、显示隐藏和恢复默认。
- 分组、展开行、虚拟滚动和固定表头。
- 加载、空数据、部分错误、重试和乐观更新。
- 移动端切换为优先级卡片、详情抽屉和批量操作。
- 键盘网格导航、可访问名称和屏幕阅读器状态播报。

## 15. 首版不包含

- 图表与 BI 可视化体系。
- 富文本编辑器、电子表格公式、透视表和多人协作。
- 文件管理、邮件、日历排期等完整垂直产品。
- 登录鉴权、后端权限和业务数据接口。
- 拖拽式页面搭建器和低代码表单设计器。
- 自定义图标体系；默认兼容 Lucide。

## 16. 推荐开发顺序

1. `P0 · Foundation`：主题、令牌、布局、Button、Input、Select、Dialog、Feedback 和基础 Table。
2. `P0 · Application Core`：完整表单关系、导航、Toast、PageHeader、SettingsSection 和基础 AI Status。
3. `P1 · Business Complete`：日期、上传、完整浮层、DataGrid、筛选、批量操作和 AI 会话组件。
4. `P2 · Advanced`：高级颜色/时间/评级、Transfer、Saved Views、业务页面模式和 RTL。
5. `Release Gate`：双 React 版本、三浏览器、明暗主题、密度、移动端、包体和可访问性全部通过后，才从 `0.2.0-beta.0` 提升为稳定版本。
