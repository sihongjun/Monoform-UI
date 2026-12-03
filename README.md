# Monoform UI

为 AI 原生 SaaS、Agent 工作流和数据密集型产品打造的轻量 React 组件库。

Monoform UI 提供一套克制、统一且可组合的产品界面基础，覆盖表单、导航、数据表格、浮层、反馈状态、Agent 对话、Trace 查看和评测结果等常见场景。它不是面向大型企业生态的复杂设计平台，而是希望帮助个人开发者和中小团队，以尽量少的代码构建美观、一致、可维护的 SaaS 与 AI 产品界面。

> 当前版本：`0.2.0-beta.0`。DataGrid、Agent 和高级输入组件处于 Beta，WebGL 视觉组件处于 Experimental。

## 为什么选择 Monoform UI

- **面向真实产品**：优先覆盖 SaaS、数据工作台、Agent 对话和评测 Harness 等高频场景。
- **视觉统一**：使用语义化设计 token，避免页面中散落任意颜色、圆角、阴影和控件高度。
- **AI 原生**：内置 Agent Composer、Chat、Reasoning、Tool Call、Approval、Plan Review、Trace 和 EvaluationSummary。
- **数据密集友好**：提供 DataGrid、FilterBuilder、ColumnSettings、SavedViews、Timeline、MediaGrid 和 DocumentList。
- **重视可访问性**：组件保留键盘操作、焦点管理、ARIA 语义和状态播报，并通过 Axe 与浏览器几何测试。
- **轻量按需接入**：提供 `core`、`ai`、`data`、`effects` 和 `backgrounds` 独立入口，按实际能力加载可选依赖。
- **开源免费**：MIT License，适合个人项目和商业产品使用。

## 核心能力

- 明暗主题、舒适/紧凑密度
- Ember `#ff5500`、Cobalt、Jade、Magenta、Olive 五套品牌色系
- 中性表面层级、14/18px 圆角体系和统一控件高度
- 表单、校验、Select、Combobox、DatePicker、Upload、PeoplePicker
- AppShell、Sidebar、PageBreadcrumb、CommandPalette 和完整导航体系
- DataGrid、筛选、列配置、保存视图、Timeline 和集合布局
- AgentInput、ChatThread、ToolCall、ApprovalRequest、PlanReview
- RunOverview、TraceViewer、EvaluationSummary
- 中文优先，同时提供英文文案和可覆盖的 LocaleProvider

## 适合谁

Monoform UI 适合正在构建以下产品的开发者：

- AI Agent 与智能工作流产品
- 数据分析、运营和后台管理系统
- SaaS 工作台、设置页和团队管理界面
- Prompt、模型和工具调用管理平台
- AI 评测、Trace 分析和运行诊断工具
- 希望快速建立统一界面规范的个人项目

## 快速开始

```bash
pnpm add @monoform-ui/react
```

```tsx
import { Button, ThemeProvider } from "@monoform-ui/react";
import "@monoform-ui/react/styles.css";

export function App() {
  return (
    <ThemeProvider
      initialMode="system"
      initialDensity="comfortable"
      initialColorScheme="ember"
    >
      <Button variant="primary">继续</Button>
    </ThemeProvider>
  );
}
```

## 设计原则

- 内容优先，减少装饰性噪声
- 中性表面承托业务数据，品牌色只用于强调和状态关系
- 同一行的交互控件必须同高、同中心线
- 优先组合已有组件，不复制基础原语
- 组件行为、文档、可访问性和视觉规则共同构成契约
- 动效只用于表达状态、层级与反馈，并尊重 Reduced Motion

## 开发

```bash
pnpm install
pnpm dev
pnpm typecheck
pnpm test
pnpm build
pnpm design:check
```

## License

MIT
