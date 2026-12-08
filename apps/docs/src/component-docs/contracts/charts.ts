import type { ComponentDocContract } from "./schema";

const chartDefaults = {
  level: "reference" as const,
  interaction: {
    keyboard: ["方向键浏览数据点，Esc 关闭 Tooltip。"],
    focus: "图表交互区显示 2px 焦点环，内部图例保持独立键盘焦点。",
    pointer: ["指针悬停显示当前数据点或分类摘要。"],
  },
};

export const chartComponentContracts: ComponentDocContract[] = [
  {
    ...chartDefaults,
    name: "Sparkline",
    definition: "在紧凑指标区域内表达单一数值序列的变化方向。",
    useWhen: ["KPI 卡需要补充短期趋势，而不需要坐标轴和精确读数。"],
    avoidWhen: ["用户需要比较多个系列、读取具体时间点或查看异常明细时。"],
    alternatives: [
      { component: "LineChart", when: "需要坐标轴、图例和交互式读数。" },
      { component: "DataGrid", when: "需要精确值和排序。" },
    ],
    anatomy: [
      { part: "Trend path", purpose: "表达当前序列的变化形态。" },
      { part: "Last marker", purpose: "标记当前值。" },
    ],
    behavior: {
      model: "values、area、showLast 和 semanticTone 控制绘图。",
      states: ["default", "loading", "empty", "success", "warning", "danger"],
    },
    related: ["LineChart", "Progress"],
    keywords: ["sparkline", "trend", "kpi", "迷你趋势", "指标"],
    exampleIds: ["sparkline-default"],
  },
  {
    ...chartDefaults,
    name: "LineChart",
    definition: "展示时间或分类序列的趋势、多系列比较和数据缺口。",
    useWhen: ["用户需要理解随时间变化、异常波动或多个系列之间的关系。"],
    avoidWhen: ["分类比较更适合 BarChart，精确值比较更适合 DataGrid。"],
    alternatives: [
      { component: "BarChart", when: "数据是离散分类且需要比较大小。" },
      { component: "Sparkline", when: "只需要 KPI 内的微型趋势。" },
    ],
    anatomy: [
      { part: "Axis", purpose: "显示时间或分类刻度和数值范围。" },
      { part: "Series path", purpose: "表达一个数据系列。" },
      { part: "Tooltip", purpose: "显示当前横坐标的系列值。" },
      { part: "Legend", purpose: "切换系列可见性。" },
    ],
    behavior: {
      model: "series、xScale、area 和 showLegend 控制折线与面积表达。",
      states: [
        "default",
        "loading",
        "empty",
        "partial-data",
        "success",
        "warning",
        "danger",
      ],
      events: ["onPointerMove", "onKeyDown"],
    },
    related: ["BarChart", "Sparkline", "DataGrid"],
    keywords: ["line chart", "time series", "trend", "折线图", "趋势"],
    exampleIds: ["line-chart-default"],
  },
  {
    ...chartDefaults,
    name: "BarChart",
    definition: "比较分类数据的单一、分组或堆叠数值。",
    useWhen: ["用户需要比较团队、渠道、状态或时间桶的大小。"],
    avoidWhen: ["连续时间趋势更适合 LineChart，少量构成更适合 DonutChart。"],
    alternatives: [
      { component: "LineChart", when: "需要连续趋势和缺口表达。" },
      { component: "DataGrid", when: "需要精确值、排序和导出。" },
    ],
    anatomy: [
      { part: "Category axis", purpose: "显示可比较的分类。" },
      { part: "Bar", purpose: "表达分类或系列数值。" },
      { part: "Legend", purpose: "切换多系列可见性。" },
    ],
    behavior: {
      model: "orientation、grouping 和 series 控制柱状布局。",
      states: ["default", "loading", "empty", "positive", "negative", "stacked"],
    },
    related: ["LineChart", "DonutChart", "DataGrid"],
    keywords: ["bar chart", "ranking", "comparison", "柱状图", "排行"],
    exampleIds: ["bar-chart-default"],
  },
  {
    ...chartDefaults,
    name: "DonutChart",
    definition: "表达少量类别在整体中的构成比例。",
    useWhen: ["类别数量有限，用户主要理解部分与整体的关系。"],
    avoidWhen: ["类别超过六项或需要精确比较相近数值时。"],
    alternatives: [
      { component: "BarChart", when: "需要比较大小或类别较多。" },
      { component: "DataGrid", when: "需要精确占比和明细。" },
    ],
    anatomy: [
      { part: "Arc", purpose: "表达每个类别的占比。" },
      { part: "Center", purpose: "显示总量或当前聚焦类别。" },
      { part: "Legend", purpose: "列出类别、数值和颜色。" },
    ],
    behavior: {
      model: "data、maxSlices 和 overflowLabel 控制构成与溢出聚合。",
      states: ["default", "loading", "empty", "focused"],
    },
    related: ["BarChart", "Progress", "DataGrid"],
    keywords: ["donut chart", "composition", "share", "环形图", "占比"],
    exampleIds: ["donut-chart-default"],
  },
  {
    ...chartDefaults,
    name: "RadialGauge",
    definition: "用单一半圆弧表达配额、完成度、SLA 或范围值。",
    useWhen: ["单一指标有明确最小值、最大值和当前值。"],
    avoidWhen: ["需要比较多个类别或展示连续趋势时。"],
    alternatives: [
      { component: "Progress", when: "只需要线性完成度。" },
      { component: "ContextMeter", when: "表达 AI 上下文使用量。" },
    ],
    anatomy: [
      { part: "Track", purpose: "表达完整取值范围。" },
      { part: "Value arc", purpose: "表达当前值。" },
      { part: "Value label", purpose: "显示格式化数值和标签。" },
    ],
    behavior: {
      model: "value、min、max 和 semanticTone 控制范围与颜色。",
      states: ["default", "loading", "empty", "success", "warning", "danger"],
    },
    related: ["Progress", "ContextMeter", "Sparkline"],
    keywords: ["radial gauge", "quota", "sla", "仪表盘", "配额"],
    exampleIds: ["radial-gauge-default"],
  },
];
