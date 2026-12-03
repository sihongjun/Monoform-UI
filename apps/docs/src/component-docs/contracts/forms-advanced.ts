import type { ComponentDocContract } from "./schema";

export const advancedFormContracts: ComponentDocContract[] = [
  {
    name: "InputGroup",
    level: "reference",
    definition: "在单个输入边界内组合文本输入、前后缀或辅助动作。",
    useWhen: ["输入需要固定前缀、后缀、单位或紧凑操作。"],
    avoidWhen: ["前缀或动作与字段没有直接关系时。"],
    alternatives: [{ component: "Input", when: "普通输入不需要附加结构。" }],
    anatomy: [
      { part: "Input", purpose: "承载值。" },
      { part: "Affix", purpose: "显示单位、域名或固定文本。" },
    ],
    behavior: {
      model: "受控或非受控输入值，affix 不参与编辑。",
      states: ["default", "focus", "invalid", "disabled"],
    },
    interaction: {
      keyboard: ["输入遵循原生文本编辑。"],
      focus: "整个组共享一个焦点边界。",
    },
    related: ["Input", "Field"],
    keywords: ["input group", "prefix", "suffix", "前后缀", "输入组"],
    exampleIds: ["input-group-default"],
  },
  {
    name: "Slider",
    level: "reference",
    definition: "通过连续轨道和滑块选择单个数值。",
    useWhen: ["用户需要通过相对位置探索数值，精确输入不是首要目标。"],
    avoidWhen: ["值必须精确输入或范围很大时。"],
    alternatives: [{ component: "NumberInput", when: "需要精确数值和步进。" }],
    anatomy: [
      { part: "Track", purpose: "表示可取值范围。" },
      { part: "Thumb", purpose: "显示当前值。" },
    ],
    behavior: {
      model: "受控或非受控单值，min/max/step 限制范围。",
      states: ["default", "focus", "disabled"],
    },
    interaction: {
      keyboard: ["方向键调整，Home/End 到边界。"],
      focus: "滑块保持可见焦点。",
    },
    related: ["RangeSlider", "NumberInput"],
    keywords: ["slider", "range", "value", "滑块", "数值"],
    exampleIds: ["slider-default"],
  },
  {
    name: "RangeSlider",
    level: "reference",
    definition: "通过双滑块选择最小值与最大值。",
    useWhen: ["用户需要同时调整区间两端。"],
    avoidWhen: ["只需要单值或精确日期范围时。"],
    alternatives: [
      { component: "Slider", when: "只需要单值。" },
      { component: "DateRangePicker", when: "范围是日期。" },
    ],
    anatomy: [
      { part: "Track", purpose: "表示总范围。" },
      { part: "Min thumb", purpose: "选择下限。" },
      { part: "Max thumb", purpose: "选择上限。" },
    ],
    behavior: {
      model: "受控或非受控 [min,max]，保持下限不高于上限。",
      states: ["default", "focus", "disabled"],
    },
    interaction: {
      keyboard: ["两个滑块可独立用方向键调整。"],
      focus: "当前滑块保持可见焦点。",
    },
    related: ["Slider", "DateRangePicker"],
    keywords: ["range slider", "min max", "区间", "范围滑块"],
    exampleIds: ["range-slider-default"],
  },
  {
    name: "TagInput",
    level: "reference",
    definition: "通过文本输入创建和移除多个短标签。",
    useWhen: ["用户可以自由添加多个分类值。"],
    avoidWhen: ["值来自固定选项或标签数量很多时。"],
    alternatives: [
      { component: "MultiSelect", when: "选项固定且需要搜索。" },
      { component: "Tag", when: "只需展示已有标签。" },
    ],
    anatomy: [
      { part: "Tag list", purpose: "显示已添加标签。" },
      { part: "Text input", purpose: "输入新标签。" },
    ],
    behavior: {
      model: "受控或非受控字符串数组，回车或分隔符提交标签。",
      states: ["default", "focus", "invalid", "disabled"],
    },
    interaction: {
      keyboard: ["Enter/分隔键添加，Backspace 删除末尾标签。"],
      focus: "输入框和删除按钮保持可操作。",
    },
    related: ["Tag", "MultiSelect"],
    keywords: ["tag input", "tokens", "labels", "标签输入", "标记"],
    exampleIds: ["tag-input-default"],
  },
  {
    name: "Calendar",
    level: "reference",
    definition: "按月展示日期网格，并管理选择、月份和禁用日期。",
    useWhen: ["需要内嵌日历而不是触发器浮层时。"],
    avoidWhen: ["页面只需要打开日期选择器入口时。"],
    alternatives: [{ component: "DatePicker", when: "需要紧凑触发器和弹出日历。" }],
    anatomy: [
      { part: "Month header", purpose: "切换月份。" },
      { part: "Day grid", purpose: "选择日期。" },
    ],
    behavior: {
      model: "受控或非受控日期与月份，禁用日期不可选择。",
      states: ["default", "selected", "disabled", "outside-month"],
    },
    interaction: {
      keyboard: ["方向键移动日期，Enter 选择。"],
      focus: "日期使用网格或 roving focus 语义。",
    },
    related: ["DatePicker", "DateRangePicker"],
    keywords: ["calendar", "date", "month", "日历", "日期"],
    exampleIds: ["calendar-default"],
  },
  {
    name: "DateRangePicker",
    level: "reference",
    definition: "选择开始与结束日期，并展示日期区间。",
    useWhen: ["查询、报表或筛选依赖明确日期范围。"],
    avoidWhen: ["只需要单日或开放区间语义不清时。"],
    alternatives: [
      { component: "DatePicker", when: "只需要单个日期。" },
      { component: "RangeSlider", when: "范围是数值而不是日期。" },
    ],
    anatomy: [
      { part: "Range trigger", purpose: "显示开始和结束日期。" },
      { part: "Calendar range", purpose: "选择区间。" },
    ],
    behavior: {
      model: "受控或非受控日期范围，先选开始再选结束。",
      states: ["empty", "selecting-start", "selecting-end", "complete"],
    },
    interaction: {
      keyboard: ["触发器可打开；日历日期支持方向键和 Enter。"],
      focus: "选择完成或关闭后回到触发器。",
    },
    related: ["DatePicker", "Calendar"],
    keywords: ["date range", "start end", "日期范围", "开始", "结束"],
    exampleIds: ["date-range-picker-default"],
  },
  {
    name: "FileInput",
    level: "reference",
    definition: "提供紧凑的单文件或少量文件选择入口。",
    useWhen: ["上传入口只需要一个文件名或少量文件。"],
    avoidWhen: ["需要大面积拖放和目标文件列表时。"],
    alternatives: [
      { component: "Upload", when: "需要拖放、限制说明和完整列表。" },
      { component: "AttachmentList", when: "只需展示已有文件。" },
    ],
    anatomy: [
      { part: "File trigger", purpose: "打开原生文件选择器。" },
      { part: "Selected file", purpose: "显示当前文件名。" },
    ],
    behavior: {
      model: "由原生 file input 和可见触发区域组成。",
      states: ["empty", "selected", "disabled", "error"],
    },
    interaction: {
      keyboard: ["可见触发区可通过 Enter/Space 打开文件选择器。"],
      focus: "原生输入与触发器保持关联。",
    },
    related: ["Upload", "AttachmentList"],
    keywords: ["file input", "choose file", "文件输入", "选择文件"],
    exampleIds: ["file-input-default"],
  },
  {
    name: "Combobox",
    level: "reference",
    definition: "允许用户搜索并选择一个已知选项。",
    useWhen: ["选项较多、用户知道目标值且需要快速过滤。"],
    avoidWhen: ["允许自由文本或需要多选时。"],
    alternatives: [
      { component: "Select", when: "选项较少且不需要搜索。" },
      { component: "Autocomplete", when: "允许自由输入。" },
      { component: "MultiSelect", when: "允许多个值。" },
    ],
    anatomy: [
      { part: "Trigger", purpose: "显示当前值并打开面板。" },
      { part: "Search input", purpose: "过滤选项。" },
      { part: "Option list", purpose: "展示候选值。" },
    ],
    behavior: {
      model: "受控或非受控单值，查询只影响候选展示。",
      states: ["closed", "open", "searching", "selected", "disabled"],
    },
    interaction: {
      keyboard: ["方向键移动，Enter 选择，Escape 关闭。"],
      focus: "打开后进入搜索或选项，关闭后返回触发器。",
    },
    related: ["Select", "Autocomplete", "MultiSelect"],
    keywords: ["combobox", "search select", "组合框", "搜索选择"],
    exampleIds: ["combobox-default"],
  },
  {
    name: "MultiSelect",
    level: "reference",
    definition: "从已知选项中搜索并选择多个值。",
    useWhen: ["多选集合较大，且需要搜索或紧凑展示。"],
    avoidWhen: ["只有少量始终可见的选项时。"],
    alternatives: [
      { component: "CheckboxGroup", when: "选项少且应始终可见。" },
      { component: "TagInput", when: "值允许自由输入。" },
    ],
    anatomy: [
      { part: "Trigger", purpose: "显示已选值并打开面板。" },
      { part: "Search", purpose: "过滤候选值。" },
      { part: "Option list", purpose: "切换多个值。" },
    ],
    behavior: {
      model: "受控或非受控字符串数组。",
      states: ["closed", "open", "selected", "disabled"],
    },
    interaction: {
      keyboard: ["方向键移动，Enter/Space 切换选项。"],
      focus: "关闭后焦点返回触发器。",
    },
    related: ["Combobox", "CheckboxGroup", "TagInput"],
    keywords: ["multi select", "multiple", "多选", "搜索多选"],
    exampleIds: ["multi-select-default"],
  },
  {
    name: "Autocomplete",
    level: "reference",
    definition: "允许自由文本输入，并从建议中选择一个值。",
    useWhen: ["用户可能输入新值，也可能采用已有建议。"],
    avoidWhen: ["输入必须严格限制在固定选项中时。"],
    alternatives: [
      { component: "Combobox", when: "值必须来自固定选项。" },
      { component: "Input", when: "不需要建议。" },
    ],
    anatomy: [
      { part: "Text input", purpose: "接收自由文本。" },
      { part: "Suggestion list", purpose: "提供候选值。" },
    ],
    behavior: {
      model: "受控或非受控自由文本，选择建议会更新值。",
      states: ["default", "suggesting", "selected", "disabled"],
    },
    interaction: {
      keyboard: ["方向键移动建议，Enter 选择。"],
      focus: "建议面板关闭后焦点留在输入框。",
    },
    related: ["Combobox", "Input"],
    keywords: ["autocomplete", "suggestions", "free text", "自动完成", "建议"],
    exampleIds: ["autocomplete-default"],
  },
  {
    name: "TreeSelect",
    level: "reference",
    definition: "在可展开的层级数据中选择一个节点。",
    useWhen: ["选项具有父子层级，用户需要逐层定位。"],
    avoidWhen: ["数据是扁平选项或需要多选时。"],
    alternatives: [
      { component: "Select", when: "选项为扁平列表。" },
      { component: "TreeView", when: "主要任务是浏览层级而非表单选值。" },
    ],
    anatomy: [
      { part: "Trigger", purpose: "显示当前节点。" },
      { part: "Search", purpose: "过滤层级节点。" },
      { part: "Tree", purpose: "展开和选择节点。" },
    ],
    behavior: {
      model: "受控或非受控节点值，搜索时自动展开匹配路径。",
      states: ["closed", "open", "expanded", "selected", "disabled"],
    },
    interaction: {
      keyboard: ["方向键展开/移动，Enter 选择，Escape 关闭。"],
      focus: "关闭后返回触发器。",
    },
    related: ["TreeView", "Select"],
    keywords: ["tree select", "hierarchy", "层级选择", "树选择"],
    exampleIds: ["tree-select-default"],
  },
  {
    name: "PeoplePicker",
    level: "complete",
    definition: "在组织结构中浏览、搜索并选择一名或多名人员，最终只返回唯一的人员标识。",
    useWhen: [
      "人员分布在多层组织架构中，选择任务需要保留组织上下文。",
      "任务负责人、审批人、协作成员等场景需要单选、多选或按组织批量选择人员。",
    ],
    avoidWhen: [
      "只需要选择组织节点本身，或业务需要返回组织 ID 与人员 ID 的混合值。",
      "候选项是扁平成员列表，使用 MultiSelect 或普通 List 更直接。",
    ],
    alternatives: [
      { component: "TreeSelect", when: "表单值本身是单个层级节点。" },
      { component: "MultiSelect", when: "候选项是扁平列表且没有组织层级。" },
      { component: "List", when: "只需要展示人员集合，不需要选择面板。" },
    ],
    anatomy: [
      { part: "Trigger", purpose: "显示当前人员或已选人数并打开选择面板。" },
      { part: "Search", purpose: "跨组织搜索人员并显示所属路径。" },
      { part: "Organization tree", purpose: "浏览组织层级、展开子组织并批量选择人员。" },
      { part: "Person list", purpose: "显示当前组织直属人员并切换选择状态。" },
      { part: "Footer", purpose: "汇总已选数量，并在多选模式中取消、清空或确认。" },
    ],
    behavior: {
      model:
        "单选使用人员 ID；多选使用去重后的人员 ID 数组。多选在面板内编辑草稿，点击完成才提交；取消或关闭会丢弃草稿。组织节点只导航和批量操作，不作为返回值。",
      states: [
        "closed",
        "open",
        "loading",
        "searching",
        "empty",
        "error",
        "selected",
        "disabled",
      ],
      events: ["onOpenChange", "onValueChange"],
    },
    interaction: {
      keyboard: [
        "组织树支持上下方向键、Home、End、左右方向键和 Enter/Space。",
        "人员列表支持上下方向键、Home、End、Enter/Space 和复选框切换。",
        "Escape 关闭面板；多选关闭时丢弃未确认草稿。",
      ],
      focus: "打开后焦点进入搜索框；关闭、取消或提交后焦点返回触发器。",
      pointer: [
        "桌面端使用 Popover 双栏浏览；移动端使用 Drawer 两级导航。",
        "点击组织名称查看直属人员，点击展开按钮加载或展开子组织。",
      ],
    },
    content: {
      labels: [
        "清楚区分组织、直属人员、已选人数和批量选择动作。",
        "搜索结果必须显示人员所属组织路径，避免同名人员混淆。",
      ],
      empty: "分别说明无可用组织、组织无直属人员、无人员和无搜索结果。",
      error: "加载或搜索失败时保留当前选择，并提供重试入口。",
      localization: "所有空状态、错误、计数、展开和批量选择标签使用 locale。",
    },
    visual: {
      sizes: ["sm", "md", "lg"],
      density: "触发器与同一表单行控件保持相同 computed height 和中心线。",
      responsive:
        "760px 以下切换为 Drawer；组织与人员不并排挤压，使用两级导航并保持 1px 分隔。",
    },
    related: ["Avatar", "Checkbox", "List", "Popover", "Drawer", "TreeSelect"],
    migration:
      "从扁平 MultiSelect 迁移时，将人员改为带 members 和 children 的组织树，并为尚未加载的节点设置 hasMoreMembers 或 hasMoreChildren。",
    keywords: [
      "people picker",
      "member picker",
      "organization",
      "人员选择",
      "成员选择",
      "组织架构",
    ],
    exampleIds: ["people-picker-single", "people-picker-multiple"],
  },
];
