import { createContext, useContext, useMemo, type ReactNode } from "react";

export interface MonoformMessages {
  common: {
    close: string;
    clear: string;
    loading: string;
    progress: string;
    notification: string;
    selectedCount: (count: number) => string;
    statusLabel: (status: string) => string;
    status: {
      online: string;
      busy: string;
      offline: string;
    };
  };
  charts: {
    empty: string;
    other: string;
    currentValue: string;
    legend: string;
    labelColumn: string;
    valueColumn: string;
  };
  forms: {
    searchPlaceholder: string;
    clearSearch: string;
    showPassword: string;
    hidePassword: string;
    decreaseValue: string;
    increaseValue: string;
    rangeMinimum: (label: string) => string;
    rangeMaximum: (label: string) => string;
    selectOption: string;
    selectOptions: string;
    addTag: string;
    removeTag: (tag: string) => string;
    uploadFiles: string;
    uploadDescription: string;
    maxFileSize: (size: string) => string;
    filesTooLarge: (size: string) => string;
    selectedFiles: string;
    removeFile: (name: string) => string;
    searchOptions: string;
    noMatchingOptions: string;
    fileTypeNotAllowed: (name: string) => string;
    clearSelection: string;
    suggestions: string;
    startTyping: string;
    noMatchingNodes: string;
    selectNode: string;
    searchNodes: string;
    options: string;
    previousMonth: string;
    nextMonth: string;
    selectDate: string;
    selectDateRange: string;
    clearDate: string;
    clearRange: string;
    chooseFiles: string;
  };
  peoplePicker: {
    selectPerson: string;
    selectPeople: string;
    searchPeople: string;
    organizations: string;
    members: string;
    memberCount: (count: number) => string;
    selectedCount: (count: number) => string;
    singleSelected: string;
    noneSelected: string;
    done: string;
    cancel: string;
    back: string;
    retry: string;
    loadError: string;
    searchError: string;
    searchingPeople: string;
    loadingMembers: string;
    maxSelectedError: (count: number) => string;
    noOrganizations: string;
    noPeople: string;
    noDirectMembers: string;
    noSearchResults: string;
    selectOrganization: (organization: string) => string;
    expandOrganization: (organization: string) => string;
    collapseOrganization: (organization: string) => string;
  };
  navigation: {
    breadcrumb: string;
    previousLevel: string;
    pagination: string;
    previousPage: string;
    nextPage: string;
    page: (page: number) => string;
    progressSteps: string;
    skipToContent: string;
    openNavigation: string;
    closeNavigation: string;
    collapseSidebar: string;
    expandSidebar: string;
    appNavigation: string;
    primaryNavigation: string;
    mainContent: string;
    commandPlaceholder: string;
    openCommands: string;
    noCommands: string;
    commandKeyboardHint: string;
    commandError: string;
  };
  overlays: {
    closeDialog: string;
    closeAlert: string;
    closeNotification: string;
  };
  dataGrid: {
    searchRows: string;
    dataTable: string;
    filters: string;
    filterRows: string;
    resetFilters: string;
    filterColumn: (column: string) => string;
    filterBy: (column: string) => string;
    columns: string;
    visibleColumns: string;
    configureColumn: (column: string) => string;
    resizeColumn: (column: string) => string;
    pinLeft: string;
    pinRight: string;
    unpin: string;
    groupBy: (column: string) => string;
    ungroup: (column: string) => string;
    expandGroup: (group: string) => string;
    collapseGroup: (group: string) => string;
    groupCount: (count: number) => string;
    hideColumn: string;
    selectAllRows: string;
    selectRow: (row: number) => string;
    select: string;
    noResults: string;
    noResultsDescription: string;
    clearSelection: string;
    openRow: string;
    rowDetails: string;
    rowDetailsDescription: string;
    rowRange: (start: number, end: number, total: number) => string;
  };
  ai: {
    thinking: string;
    searching: string;
    listening: string;
    solving: string;
    speaking: string;
    error: string;
    orbLabel: (state: string) => string;
  };
  aiInteraction: {
    clarificationTitle: string;
    clarificationDescription: string;
    clarificationOptions: string;
    submit: string;
    skip: string;
    approvalTitle: string;
    approvalDescription: string;
    risk: {
      low: string;
      medium: string;
      high: string;
    };
    approve: string;
    reject: string;
    approved: string;
    rejected: string;
    planTitle: string;
    planDescription: string;
    pending: string;
    changesRequested: string;
    requestChanges: string;
    approvePlan: string;
    modelLabel: string;
    modelPlaceholder: string;
    modelOptions: string;
    contextWindow: (value: ReactNode) => string;
    contextLabel: string;
    contextValue: (used: string, limit: string) => string;
    contextRemaining: (remaining: string) => string;
  };
  effects: {
    thinkingOrb: Record<string, string>;
    voiceRing: Record<string, string>;
    botType: Record<string, string>;
    botState: Record<string, string>;
    botAvatar: (type: string, state: string) => string;
    imageGeneration: {
      label: string;
      loading: string;
      revealing: string;
      visible: string;
      hiding: string;
      regenerating: string;
      idle: string;
      fallback: string;
      reducedMotion: string;
    };
  };
  agentInput: {
    placeholder: string;
    modelLabel: string;
    parametersLabel: string;
    attachFile: string;
    chooseAttachment: string;
    send: string;
    sending: string;
    removeAttachment: (name: string) => string;
    shortcutHint: string;
  };
  aiCreationInput: {
    label: string;
    prompt: string;
    placeholder: string;
    mode: string;
    model: string;
    addFile: string;
    chooseFiles: string;
    removeFile: (name: string) => string;
    ratio: string;
    resolution: string;
    custom: string;
    width: string;
    height: string;
    lockRatio: string;
    count: string;
    countValue: (count: number) => string;
    mention: string;
    references: string;
    noReferences: string;
    noReferencesDescription: string;
    createReference: string;
    credits: string;
    send: string;
    sending: string;
  };
  harness: {
    runOverview: string;
    run: string;
    model: string;
    startedAt: string;
    finishedAt: string;
    duration: string;
    cases: string;
    runProgress: string;
    metric: string;
    evaluationSummary: string;
    evaluation: string;
    score: string;
    reason: string;
    traceViewer: string;
    traceTree: string;
    spans: string;
    spanCount: (count: number) => string;
    loadingTrace: string;
    emptyTrace: string;
    selectSpan: string;
    selectSpanDescription: string;
    backToSpans: string;
    spanId: string;
    spanTypeLabel: string;
    offset: string;
    spanError: string;
    input: string;
    output: string;
    attributes: string;
    events: string;
    noSpanDetails: string;
    runStatus: Record<
      | "queued"
      | "running"
      | "paused"
      | "succeeded"
      | "failed"
      | "cancelled"
      | "needs-review",
      string
    >;
    evaluationStatus: Record<"passed" | "failed" | "warning" | "skipped", string>;
    spanType: Record<
      "agent" | "model" | "tool" | "retrieval" | "approval" | "custom",
      string
    >;
    spanStatus: Record<
      "pending" | "running" | "success" | "warning" | "error" | "cancelled",
      string
    >;
  };
  agentChat: {
    threadLabel: string;
    emptyTitle: string;
    emptyDescription: string;
    roleLabels: {
      user: string;
      assistant: string;
      system: string;
      tool: string;
    };
    copy: string;
    copied: string;
    retry: string;
    goodResponse: string;
    badResponse: string;
    moreActions: string;
    reasoning: string;
    showReasoning: string;
    hideReasoning: string;
    running: string;
    completed: string;
    failed: string;
    awaitingApproval: string;
    toolCall: string;
    parameters: string;
    result: string;
    retryTool: string;
    citationSource: string;
    attachments: string;
    removeAttachment: (name: string) => string;
    suggestions: string;
    useSuggestion: (suggestion: string) => string;
  };
  dataWorkbench: {
    addCondition: string;
    removeCondition: string;
    field: string;
    operator: string;
    value: string;
    matchAll: string;
    matchAny: string;
    noConditions: string;
    columnSettings: string;
    resetColumns: string;
    hideColumn: (column: string) => string;
    pinLeft: string;
    pinRight: string;
    unpin: string;
    columnWidth: string;
    moveUp: string;
    moveDown: string;
    savedViews: string;
    newView: string;
    sharedView: string;
    privateView: string;
    renameView: string;
    deleteView: string;
    noViews: string;
    clearSelection: string;
    selectedRows: (count: number) => string;
    rowAction: (index: number) => string;
    treeView: string;
    expandNode: string;
    collapseNode: string;
    emptyList: string;
    emptyTable: string;
  };
}

export type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

export type MonoformMessageOverrides = DeepPartial<MonoformMessages>;

export interface LocaleContextValue {
  locale: string;
  messages: MonoformMessages;
  formatDate: (value: Date | number, options?: Intl.DateTimeFormatOptions) => string;
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
}

export const zhCNMessages: MonoformMessages = {
  common: {
    close: "关闭",
    clear: "清除",
    loading: "加载中",
    progress: "进度",
    notification: "通知",
    selectedCount: (count) => `已选择 ${count} 项`,
    statusLabel: (status) => `${status}状态`,
    status: {
      online: "在线",
      busy: "忙碌",
      offline: "离线",
    },
  },
  charts: {
    empty: "暂无图表数据",
    other: "其他",
    currentValue: "当前值",
    legend: "图例",
    labelColumn: "标签",
    valueColumn: "数值",
  },
  forms: {
    searchPlaceholder: "搜索…",
    clearSearch: "清除搜索",
    showPassword: "显示密码",
    hidePassword: "隐藏密码",
    decreaseValue: "减小数值",
    increaseValue: "增大数值",
    rangeMinimum: (label) => `${label}最小值`,
    rangeMaximum: (label) => `${label}最大值`,
    selectOption: "请选择一个选项",
    selectOptions: "请选择选项",
    addTag: "添加标签",
    removeTag: (tag) => `移除标签 ${tag}`,
    uploadFiles: "上传文件",
    uploadDescription: "将文件拖到此处，或选择文件。",
    maxFileSize: (size) => `每个文件最大 ${size}`,
    filesTooLarge: (size) => `文件大小不能超过 ${size}。`,
    selectedFiles: "已选文件",
    removeFile: (name) => `移除文件 ${name}`,
    searchOptions: "搜索选项",
    noMatchingOptions: "没有匹配的选项",
    fileTypeNotAllowed: (name) => `不支持文件类型：${name}`,
    clearSelection: "清除选择",
    suggestions: "建议选项",
    startTyping: "开始输入",
    noMatchingNodes: "没有匹配的节点",
    selectNode: "选择节点",
    searchNodes: "搜索节点",
    options: "选项",
    previousMonth: "上个月",
    nextMonth: "下个月",
    selectDate: "选择日期",
    selectDateRange: "选择日期范围",
    clearDate: "清除日期",
    clearRange: "清除范围",
    chooseFiles: "选择文件",
  },
  peoplePicker: {
    selectPerson: "选择人员",
    selectPeople: "选择人员",
    searchPeople: "搜索人员",
    organizations: "组织",
    members: "人员",
    memberCount: (count) => `${count} 人`,
    selectedCount: (count) => `已选 ${count} 人`,
    singleSelected: "已选择 1 人",
    noneSelected: "尚未选择",
    done: "完成",
    cancel: "取消",
    back: "返回组织",
    retry: "重试",
    loadError: "人员或组织加载失败",
    searchError: "人员搜索失败",
    searchingPeople: "正在搜索人员",
    loadingMembers: "正在加载人员",
    maxSelectedError: (count) => `最多选择 ${count} 人`,
    noOrganizations: "暂无可用组织",
    noPeople: "暂无人员",
    noDirectMembers: "该组织暂无直属人员",
    noSearchResults: "没有匹配的人员",
    selectOrganization: (organization) => `选择 ${organization} 下全部人员`,
    expandOrganization: (organization) => `展开 ${organization}`,
    collapseOrganization: (organization) => `收起 ${organization}`,
  },
  navigation: {
    breadcrumb: "面包屑导航",
    previousLevel: "返回上一级",
    pagination: "分页导航",
    previousPage: "上一页",
    nextPage: "下一页",
    page: (page) => `第 ${page} 页`,
    progressSteps: "流程步骤",
    skipToContent: "跳到主要内容",
    openNavigation: "打开导航",
    closeNavigation: "关闭导航",
    collapseSidebar: "收起侧栏",
    expandSidebar: "展开侧栏",
    appNavigation: "应用导航",
    primaryNavigation: "一级导航",
    mainContent: "主要内容",
    commandPlaceholder: "搜索页面或运行命令…",
    openCommands: "打开命令面板",
    noCommands: "没有匹配的命令",
    commandKeyboardHint: "↑↓ 选择 · Enter 执行 · Esc 关闭",
    commandError: "命令执行失败，请重试。",
  },
  overlays: {
    closeDialog: "关闭对话框",
    closeAlert: "关闭提示",
    closeNotification: "关闭通知",
  },
  dataGrid: {
    searchRows: "搜索行",
    dataTable: "数据表格",
    filters: "筛选",
    filterRows: "筛选行",
    resetFilters: "重置",
    filterColumn: (column) => `筛选${column}`,
    filterBy: (column) => `按${column}筛选`,
    columns: "列",
    visibleColumns: "可见列",
    configureColumn: (column) => `配置${column}列`,
    resizeColumn: (column) => `调整${column}列宽`,
    pinLeft: "固定到左侧",
    pinRight: "固定到右侧",
    unpin: "取消固定",
    groupBy: (column) => `按${column}分组`,
    ungroup: (column) => `取消${column}分组`,
    expandGroup: (group) => `展开分组 ${group}`,
    collapseGroup: (group) => `收起分组 ${group}`,
    groupCount: (count) => `共 ${count} 行`,
    hideColumn: "隐藏列",
    selectAllRows: "选择全部行",
    selectRow: (row) => `选择第 ${row} 行`,
    select: "选择",
    noResults: "没有结果",
    noResultsDescription: "请调整搜索或筛选条件。",
    clearSelection: "清除选择",
    openRow: "打开行详情",
    rowDetails: "行详情",
    rowDetailsDescription: "查看完整记录及相关字段。",
    rowRange: (start, end, total) => `第 ${start}–${end} 项，共 ${total} 项`,
  },
  ai: {
    thinking: "思考中…",
    searching: "搜索中…",
    listening: "聆听中…",
    solving: "处理中…",
    speaking: "回答中…",
    error: "连接已中断",
    orbLabel: (state) => `AI 助手状态：${state}`,
  },
  aiInteraction: {
    clarificationTitle: "需要确认几个选项",
    clarificationDescription: "选择后继续，智能体会按确认结果执行。",
    clarificationOptions: "待确认选项",
    submit: "继续",
    skip: "跳过",
    approvalTitle: "等待你的批准",
    approvalDescription: "确认智能体可以继续执行该操作。",
    risk: {
      low: "低风险",
      medium: "中风险",
      high: "高风险",
    },
    approve: "批准",
    reject: "拒绝",
    approved: "已批准",
    rejected: "已拒绝",
    planTitle: "确认执行计划",
    planDescription: "检查步骤后批准计划，或要求智能体调整。",
    pending: "待确认",
    changesRequested: "需要调整",
    requestChanges: "调整计划",
    approvePlan: "批准计划",
    modelLabel: "模型",
    modelPlaceholder: "选择模型",
    modelOptions: "可选模型",
    contextWindow: (value) => `上下文 ${value}`,
    contextLabel: "上下文使用量",
    contextValue: (used, limit) => `已使用 ${used}，上限 ${limit}`,
    contextRemaining: (remaining) => `剩余 ${remaining}`,
  },
  effects: {
    thinkingOrb: {
      working: "正在工作",
      searching: "正在搜索",
      solving: "正在求解",
      listening: "正在聆听",
      connecting: "正在连接",
      weaving: "正在规划",
      composing: "正在生成",
      breathing: "正在思考",
      shaping: "正在塑形",
    },
    voiceRing: {
      idle: "语音环待机中",
      listening: "语音环正在聆听",
      speaking: "语音环正在播放语音",
      processing: "语音环正在处理",
    },
    botType: {
      clover: "四叶草",
      flower: "花朵",
      triangle: "三角形",
      square: "方形",
      blob: "团块",
      ghost: "幽灵",
      circle: "圆形",
      drop: "水滴",
      star: "星星",
      droid: "机器人",
      mech: "机械体",
      alien: "外星人",
      hexagon: "六边形",
      cat: "猫咪",
      cloud: "云朵",
      pill: "胶囊",
      pebble: "卵石",
      puddle: "水洼",
    },
    botState: {
      default: "空闲",
      working: "工作中",
      sleeping: "休眠中",
    },
    botAvatar: (type, state) => `${type}机器人，${state}`,
    imageGeneration: {
      label: "图像生成效果",
      loading: "正在加载图像",
      revealing: "正在揭示图像",
      visible: "图像已显示",
      hiding: "正在隐藏图像",
      regenerating: "正在重新生成图像",
      idle: "图像效果已就绪",
      fallback: "当前环境无法播放图像动态效果，已显示静态预览",
      reducedMotion: "已根据动态效果偏好显示静态图像",
    },
  },
  agentInput: {
    placeholder: "让智能体帮你完成什么？",
    modelLabel: "模型",
    parametersLabel: "参数",
    attachFile: "添加附件",
    chooseAttachment: "选择附件",
    send: "发送消息",
    sending: "正在发送",
    removeAttachment: (name) => `移除附件 ${name}`,
    shortcutHint: "Enter 发送 · Shift + Enter 换行",
  },
  aiCreationInput: {
    label: "AI 创作输入",
    prompt: "创作提示词",
    placeholder: "上传参考图、输入文字或 @ 主体，描述你想生成的内容。",
    mode: "创作模式",
    model: "模型",
    addFile: "添加参考图",
    chooseFiles: "选择参考图",
    removeFile: (name) => `移除参考图 ${name}`,
    ratio: "画面比例",
    resolution: "分辨率",
    custom: "自定义",
    width: "宽度",
    height: "高度",
    lockRatio: "锁定画面比例",
    count: "生成数量",
    countValue: (count) => `${count} 张`,
    mention: "引用主体",
    references: "引用主体",
    noReferences: "还没有可用主体",
    noReferencesDescription: "创建主体后即可在提示词中通过 @ 引用。",
    createReference: "创建主体",
    credits: "可用额度",
    send: "开始生成",
    sending: "正在提交生成任务",
  },
  harness: {
    runOverview: "评测运行概览",
    run: "评测运行",
    model: "模型",
    startedAt: "开始时间",
    finishedAt: "完成时间",
    duration: "耗时",
    cases: "用例",
    runProgress: "运行进度",
    metric: "指标",
    evaluationSummary: "评测结果摘要",
    evaluation: "评测结果",
    score: "得分",
    reason: "失败原因",
    traceViewer: "执行 Trace",
    traceTree: "Trace 跨度树",
    spans: "执行跨度",
    spanCount: (count) => `${count} 个跨度`,
    loadingTrace: "正在加载执行 Trace",
    emptyTrace: "暂无执行 Trace",
    selectSpan: "选择一个执行跨度",
    selectSpanDescription: "查看输入、输出、属性和事件。",
    backToSpans: "返回跨度列表",
    spanId: "跨度 ID",
    spanTypeLabel: "类型",
    offset: "起始偏移",
    spanError: "跨度错误",
    input: "输入",
    output: "输出",
    attributes: "属性",
    events: "事件",
    noSpanDetails: "该跨度没有更多详情",
    runStatus: {
      queued: "排队中",
      running: "运行中",
      paused: "已暂停",
      succeeded: "已完成",
      failed: "失败",
      cancelled: "已取消",
      "needs-review": "需要复核",
    },
    evaluationStatus: {
      passed: "通过",
      failed: "失败",
      warning: "警告",
      skipped: "已跳过",
    },
    spanType: {
      agent: "智能体",
      model: "模型",
      tool: "工具",
      retrieval: "检索",
      approval: "审批",
      custom: "自定义",
    },
    spanStatus: {
      pending: "等待中",
      running: "运行中",
      success: "成功",
      warning: "警告",
      error: "错误",
      cancelled: "已取消",
    },
  },
  agentChat: {
    threadLabel: "对话记录",
    emptyTitle: "开始新的对话",
    emptyDescription: "输入任务后，智能体会在这里展示回复、推理和工具调用。",
    roleLabels: {
      user: "你",
      assistant: "智能体",
      system: "系统",
      tool: "工具",
    },
    copy: "复制消息",
    copied: "已复制",
    retry: "重新生成",
    goodResponse: "回答有帮助",
    badResponse: "回答没帮助",
    moreActions: "更多消息操作",
    reasoning: "推理过程",
    showReasoning: "展开推理过程",
    hideReasoning: "收起推理过程",
    running: "运行中",
    completed: "已完成",
    failed: "失败",
    awaitingApproval: "等待审批",
    toolCall: "工具调用",
    parameters: "参数",
    result: "执行结果",
    retryTool: "重试工具",
    citationSource: "引用来源",
    attachments: "附件",
    removeAttachment: (name) => `移除附件 ${name}`,
    suggestions: "建议追问",
    useSuggestion: (suggestion) => `使用建议：${suggestion}`,
  },
  dataWorkbench: {
    addCondition: "添加条件",
    removeCondition: "删除条件",
    field: "字段",
    operator: "条件",
    value: "值",
    matchAll: "满足全部",
    matchAny: "满足任一",
    noConditions: "尚未添加筛选条件",
    columnSettings: "列设置",
    resetColumns: "恢复默认",
    hideColumn: (column) => `隐藏${column}列`,
    pinLeft: "固定到左侧",
    pinRight: "固定到右侧",
    unpin: "取消固定",
    columnWidth: "列宽",
    moveUp: "上移",
    moveDown: "下移",
    savedViews: "保存视图",
    newView: "新建视图",
    sharedView: "共享",
    privateView: "私有",
    renameView: "重命名",
    deleteView: "删除",
    noViews: "还没有保存视图",
    clearSelection: "清除选择",
    selectedRows: (count) => `已选择 ${count} 行`,
    rowAction: (index) => `打开第 ${index} 行`,
    treeView: "树形视图",
    expandNode: "展开节点",
    collapseNode: "收起节点",
    emptyList: "暂无列表数据",
    emptyTable: "暂无表格数据",
  },
};

export const enUSMessages: MonoformMessages = {
  common: {
    close: "Close",
    clear: "Clear",
    loading: "Loading",
    progress: "Progress",
    notification: "Notification",
    selectedCount: (count) => `${count} selected`,
    statusLabel: (status) => `${status} status`,
    status: {
      online: "Online",
      busy: "Busy",
      offline: "Offline",
    },
  },
  charts: {
    empty: "No chart data",
    other: "Other",
    currentValue: "Current value",
    legend: "Legend",
    labelColumn: "Label",
    valueColumn: "Value",
  },
  forms: {
    searchPlaceholder: "Search...",
    clearSearch: "Clear search",
    showPassword: "Show password",
    hidePassword: "Hide password",
    decreaseValue: "Decrease value",
    increaseValue: "Increase value",
    rangeMinimum: (label) => `${label} minimum`,
    rangeMaximum: (label) => `${label} maximum`,
    selectOption: "Select an option",
    selectOptions: "Select options",
    addTag: "Add a tag",
    removeTag: (tag) => `Remove ${tag}`,
    uploadFiles: "Upload files",
    uploadDescription: "Drag and drop files here, or choose files.",
    maxFileSize: (size) => `Maximum ${size} per file`,
    filesTooLarge: (size) => `Files must be ${size} or smaller.`,
    selectedFiles: "Selected files",
    removeFile: (name) => `Remove ${name}`,
    searchOptions: "Search options",
    noMatchingOptions: "No matching options",
    fileTypeNotAllowed: (name) => `Unsupported file type: ${name}`,
    clearSelection: "Clear",
    suggestions: "Suggestions",
    startTyping: "Start typing",
    noMatchingNodes: "No matching nodes",
    selectNode: "Select a node",
    searchNodes: "Search nodes",
    options: "Options",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    selectDate: "Select date",
    selectDateRange: "Select date range",
    clearDate: "Clear date",
    clearRange: "Clear range",
    chooseFiles: "Choose files",
  },
  peoplePicker: {
    selectPerson: "Select a person",
    selectPeople: "Select people",
    searchPeople: "Search people",
    organizations: "Organizations",
    members: "People",
    memberCount: (count) => `${count} ${count === 1 ? "person" : "people"}`,
    selectedCount: (count) => `${count} selected`,
    singleSelected: "1 person selected",
    noneSelected: "No one selected",
    done: "Done",
    cancel: "Cancel",
    back: "Back to organizations",
    retry: "Retry",
    loadError: "Unable to load people or organizations",
    searchError: "Unable to search people",
    searchingPeople: "Searching people",
    loadingMembers: "Loading people",
    maxSelectedError: (count) =>
      `You can select up to ${count} ${count === 1 ? "person" : "people"}`,
    noOrganizations: "No organizations available",
    noPeople: "No people available",
    noDirectMembers: "This organization has no direct members",
    noSearchResults: "No matching people",
    selectOrganization: (organization) => `Select everyone in ${organization}`,
    expandOrganization: (organization) => `Expand ${organization}`,
    collapseOrganization: (organization) => `Collapse ${organization}`,
  },
  navigation: {
    breadcrumb: "Breadcrumb",
    previousLevel: "Back one level",
    pagination: "Pagination",
    previousPage: "Previous page",
    nextPage: "Next page",
    page: (page) => `Page ${page}`,
    progressSteps: "Progress steps",
    skipToContent: "Skip to main content",
    openNavigation: "Open navigation",
    closeNavigation: "Close navigation",
    collapseSidebar: "Collapse sidebar",
    expandSidebar: "Expand sidebar",
    appNavigation: "Application navigation",
    primaryNavigation: "Primary navigation",
    mainContent: "Main content",
    commandPlaceholder: "Search pages or run a command...",
    openCommands: "Open command palette",
    noCommands: "No matching commands",
    commandKeyboardHint: "↑↓ to select · Enter to run · Esc to close",
    commandError: "The command failed. Try again.",
  },
  overlays: {
    closeDialog: "Close dialog",
    closeAlert: "Close alert",
    closeNotification: "Close notification",
  },
  dataGrid: {
    searchRows: "Search rows",
    dataTable: "Data table",
    filters: "Filters",
    filterRows: "Filter rows",
    resetFilters: "Reset",
    filterColumn: (column) => `Filter ${column}`,
    filterBy: (column) => `Filter by ${column}`,
    columns: "Columns",
    visibleColumns: "Visible columns",
    configureColumn: (column) => `Configure ${column} column`,
    resizeColumn: (column) => `Resize ${column} column`,
    pinLeft: "Pin left",
    pinRight: "Pin right",
    unpin: "Unpin",
    groupBy: (column) => `Group by ${column}`,
    ungroup: (column) => `Ungroup ${column}`,
    expandGroup: (group) => `Expand group ${group}`,
    collapseGroup: (group) => `Collapse group ${group}`,
    groupCount: (count) => `${count} rows`,
    hideColumn: "Hide column",
    selectAllRows: "Select all rows",
    selectRow: (row) => `Select row ${row}`,
    select: "Select",
    noResults: "No results",
    noResultsDescription: "Try changing the search or filter conditions.",
    clearSelection: "Clear",
    openRow: "Open row",
    rowDetails: "Row details",
    rowDetailsDescription: "Review the full record and related values.",
    rowRange: (start, end, total) => `${start}–${end} of ${total}`,
  },
  ai: {
    thinking: "Thinking...",
    searching: "Searching...",
    listening: "Listening...",
    solving: "Solving...",
    speaking: "Speaking...",
    error: "Connection interrupted",
    orbLabel: (state) => `AI assistant is ${state}`,
  },
  aiInteraction: {
    clarificationTitle: "A few choices are needed",
    clarificationDescription: "Select an option so the agent can continue.",
    clarificationOptions: "Clarification options",
    submit: "Continue",
    skip: "Skip",
    approvalTitle: "Approval required",
    approvalDescription: "Confirm that the agent may continue with this operation.",
    risk: {
      low: "Low risk",
      medium: "Medium risk",
      high: "High risk",
    },
    approve: "Approve",
    reject: "Reject",
    approved: "Approved",
    rejected: "Rejected",
    planTitle: "Review execution plan",
    planDescription: "Review the steps, then approve or request changes.",
    pending: "Pending",
    changesRequested: "Changes requested",
    requestChanges: "Request changes",
    approvePlan: "Approve plan",
    modelLabel: "Model",
    modelPlaceholder: "Select model",
    modelOptions: "Available models",
    contextWindow: (value) => `Context ${value}`,
    contextLabel: "Context usage",
    contextValue: (used, limit) => `${used} used of ${limit}`,
    contextRemaining: (remaining) => `${remaining} remaining`,
  },
  effects: {
    thinkingOrb: {
      working: "Working",
      searching: "Searching",
      solving: "Solving",
      listening: "Listening",
      connecting: "Connecting",
      weaving: "Planning",
      composing: "Composing",
      breathing: "Thinking",
      shaping: "Shaping",
    },
    voiceRing: {
      idle: "Voice ring idle",
      listening: "Voice ring listening",
      speaking: "Voice ring speaking",
      processing: "Voice ring processing",
    },
    botType: {
      clover: "Clover",
      flower: "Flower",
      triangle: "Triangle",
      square: "Square",
      blob: "Blob",
      ghost: "Ghost",
      circle: "Circle",
      drop: "Drop",
      star: "Star",
      droid: "Droid",
      mech: "Mech",
      alien: "Alien",
      hexagon: "Hexagon",
      cat: "Cat",
      cloud: "Cloud",
      pill: "Pill",
      pebble: "Pebble",
      puddle: "Puddle",
    },
    botState: {
      default: "idle",
      working: "working",
      sleeping: "sleeping",
    },
    botAvatar: (type, state) => `${type} bot, ${state}`,
    imageGeneration: {
      label: "Image generation effect",
      loading: "Loading image",
      revealing: "Revealing image",
      visible: "Image visible",
      hiding: "Hiding image",
      regenerating: "Regenerating image",
      idle: "Image effect ready",
      fallback: "Image effects are unavailable, showing a static preview",
      reducedMotion: "Showing a static image based on motion preferences",
    },
  },
  agentInput: {
    placeholder: "What should the agent work on?",
    modelLabel: "Model",
    parametersLabel: "Parameters",
    attachFile: "Add attachment",
    chooseAttachment: "Choose attachment",
    send: "Send message",
    sending: "Sending",
    removeAttachment: (name) => `Remove attachment ${name}`,
    shortcutHint: "Enter to send · Shift + Enter for a new line",
  },
  aiCreationInput: {
    label: "AI creation input",
    prompt: "Creative prompt",
    placeholder: "Upload references, type a prompt, or use @ to reference a subject.",
    mode: "Creation mode",
    model: "Model",
    addFile: "Add reference image",
    chooseFiles: "Choose reference images",
    removeFile: (name) => `Remove reference image ${name}`,
    ratio: "Aspect ratio",
    resolution: "Resolution",
    custom: "Custom",
    width: "Width",
    height: "Height",
    lockRatio: "Lock aspect ratio",
    count: "Generation count",
    countValue: (count) => `${count} ${count === 1 ? "image" : "images"}`,
    mention: "Reference subject",
    references: "Subjects",
    noReferences: "No subjects yet",
    noReferencesDescription: "Create a subject, then reference it with @ in the prompt.",
    createReference: "Create subject",
    credits: "Available credits",
    send: "Start generation",
    sending: "Submitting generation task",
  },
  harness: {
    runOverview: "Evaluation run overview",
    run: "Evaluation run",
    model: "Model",
    startedAt: "Started",
    finishedAt: "Finished",
    duration: "Duration",
    cases: "Cases",
    runProgress: "Run progress",
    metric: "Metric",
    evaluationSummary: "Evaluation summary",
    evaluation: "Evaluation",
    score: "Score",
    reason: "Failure reason",
    traceViewer: "Execution trace",
    traceTree: "Trace span tree",
    spans: "Spans",
    spanCount: (count) => `${count} ${count === 1 ? "span" : "spans"}`,
    loadingTrace: "Loading execution trace",
    emptyTrace: "No execution trace",
    selectSpan: "Select a span",
    selectSpanDescription: "Inspect inputs, outputs, attributes and events.",
    backToSpans: "Back to spans",
    spanId: "Span ID",
    spanTypeLabel: "Type",
    offset: "Start offset",
    spanError: "Span error",
    input: "Input",
    output: "Output",
    attributes: "Attributes",
    events: "Events",
    noSpanDetails: "This span has no more details",
    runStatus: {
      queued: "Queued",
      running: "Running",
      paused: "Paused",
      succeeded: "Succeeded",
      failed: "Failed",
      cancelled: "Cancelled",
      "needs-review": "Needs review",
    },
    evaluationStatus: {
      passed: "Passed",
      failed: "Failed",
      warning: "Warning",
      skipped: "Skipped",
    },
    spanType: {
      agent: "Agent",
      model: "Model",
      tool: "Tool",
      retrieval: "Retrieval",
      approval: "Approval",
      custom: "Custom",
    },
    spanStatus: {
      pending: "Pending",
      running: "Running",
      success: "Success",
      warning: "Warning",
      error: "Error",
      cancelled: "Cancelled",
    },
  },
  agentChat: {
    threadLabel: "Conversation",
    emptyTitle: "Start a conversation",
    emptyDescription: "Replies, reasoning and tool calls will appear here.",
    roleLabels: {
      user: "You",
      assistant: "Assistant",
      system: "System",
      tool: "Tool",
    },
    copy: "Copy message",
    copied: "Copied",
    retry: "Regenerate",
    goodResponse: "Helpful response",
    badResponse: "Unhelpful response",
    moreActions: "More message actions",
    reasoning: "Reasoning",
    showReasoning: "Show reasoning",
    hideReasoning: "Hide reasoning",
    running: "Running",
    completed: "Completed",
    failed: "Failed",
    awaitingApproval: "Awaiting approval",
    toolCall: "Tool call",
    parameters: "Parameters",
    result: "Result",
    retryTool: "Retry tool",
    citationSource: "Citation source",
    attachments: "Attachments",
    removeAttachment: (name) => `Remove attachment ${name}`,
    suggestions: "Suggested follow-ups",
    useSuggestion: (suggestion) => `Use suggestion: ${suggestion}`,
  },
  dataWorkbench: {
    addCondition: "Add condition",
    removeCondition: "Remove condition",
    field: "Field",
    operator: "Operator",
    value: "Value",
    matchAll: "Match all",
    matchAny: "Match any",
    noConditions: "No filter conditions",
    columnSettings: "Column settings",
    resetColumns: "Reset",
    hideColumn: (column) => `Hide ${column} column`,
    pinLeft: "Pin left",
    pinRight: "Pin right",
    unpin: "Unpin",
    columnWidth: "Column width",
    moveUp: "Move up",
    moveDown: "Move down",
    savedViews: "Saved views",
    newView: "New view",
    sharedView: "Shared",
    privateView: "Private",
    renameView: "Rename",
    deleteView: "Delete",
    noViews: "No saved views yet",
    clearSelection: "Clear selection",
    selectedRows: (count) => `${count} rows selected`,
    rowAction: (index) => `Open row ${index}`,
    treeView: "Tree view",
    expandNode: "Expand node",
    collapseNode: "Collapse node",
    emptyList: "No list items",
    emptyTable: "No table data",
  },
};

function mergeMessages<T extends object>(base: T, overrides?: DeepPartial<T>): T {
  if (!overrides) return base;
  const result = { ...base } as Record<string, unknown>;
  const overrideValues = overrides as Record<string, unknown>;
  for (const key of Object.keys(overrideValues)) {
    const next = overrideValues[key];
    if (next === undefined) continue;
    const current = result[key];
    if (
      typeof current === "object" &&
      current !== null &&
      typeof next === "object" &&
      next !== null
    ) {
      result[key] = mergeMessages(current as object, next as object);
    } else {
      result[key] = next;
    }
  }
  return result as T;
}

function resolveLocaleMessages(
  locale: string,
  overrides?: MonoformMessageOverrides,
): MonoformMessages {
  const normalized = locale.toLowerCase();
  const base = normalized.startsWith("zh") ? zhCNMessages : enUSMessages;
  return mergeMessages<MonoformMessages>(base, overrides);
}

export interface LocaleProviderProps {
  locale?: string;
  messages?: MonoformMessageOverrides;
  children: ReactNode;
}

const fallbackLocale = "zh-CN";
const fallbackMessages = resolveLocaleMessages(fallbackLocale);
const fallbackContext: LocaleContextValue = {
  locale: fallbackLocale,
  messages: fallbackMessages,
  formatDate: (value, options) =>
    new Intl.DateTimeFormat(fallbackLocale, options).format(value),
  formatNumber: (value, options) =>
    new Intl.NumberFormat(fallbackLocale, options).format(value),
};

const LocaleContext = createContext<LocaleContextValue>(fallbackContext);

export function LocaleProvider({
  locale = fallbackLocale,
  messages,
  children,
}: LocaleProviderProps) {
  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      messages: resolveLocaleMessages(locale, messages),
      formatDate: (input, options) =>
        new Intl.DateTimeFormat(locale, options).format(input),
      formatNumber: (input, options) =>
        new Intl.NumberFormat(locale, options).format(input),
    }),
    [locale, messages],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}
