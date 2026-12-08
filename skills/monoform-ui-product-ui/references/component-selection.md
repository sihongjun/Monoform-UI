# Monoform UI Component Selection

Use this reference before planning or writing product JSX. Choose the most specific component that matches the interaction, not the first component with a similar name.

## Import And Setup

- Full package: `import { Button, Input, Select } from "@monoform-ui/react";`
- Core subset: `import { Button, Input, Select } from "@monoform-ui/react/core";`
- Merged stylesheet: `import "@monoform-ui/react/styles.css";`
- Core-only stylesheet: `import "@monoform-ui/react/core.css";`
- Theme and locale: wrap the product in `ThemeProvider`.
- Form structure: wrap controls in `Field` for labels, help text, and errors.

Do not guess props when TypeScript declarations are available. Inspect the installed package's `.d.ts` files or the Monoform source.

## Hard Height Contract

Controls sharing one horizontal row must have identical computed outer heights and centerlines in every density, theme and viewport. Use one `ControlSize` for the whole row. Never mix a default `SegmentedControl` with `Button size="sm"`, or a `Select` with custom `32px`/`34px` icon buttons. If a specialized toolbar uses a local height, derive it from `--mf-control-height` and apply it to every control in that row. A 1px mismatch is a failing implementation.

Adjacent mode switches must also look structurally equivalent. Prefer the same component family for neighboring switches. If one uses `SegmentedControl`, check the track and inner selected-item height, not only the outer box. Do not pair a segmented switch with an `IconButton` when the inset fill reads as a different height.

Agent Composer command strips have a second hard rule: compact single-value `Select` triggers MUST be content-sized from the selected label, fixed padding and reserved icon space. The chevron must not participate in the flex flow or push the label into flexible empty space. Keep this behavior local to `AgentInput`; ordinary form selects remain full width.

Compact `SegmentedControl` instances remain one row with local horizontal overflow. Do not turn them into a fixed-height multi-row grid where individual targets fall below 24px.

Horizontally scrollable tables, code blocks and equivalent regions must be keyboard-focusable and accessibly named.

Bare filter `Select` defaults to `width="auto"` so controls remain in a horizontal scan line. `Select` inside `Field` automatically becomes full width. Full-width selection is for form fields and deliberate structured grid columns, not for a stack of filter dropdowns.

## Selection Matrix

| Product need                                | Use first                                                                                                   | Avoid                                                               |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Primary, secondary, ghost, or danger action | `Button`                                                                                                    | Raw `<button>` with product CSS                                     |
| Compact icon-only action                    | `IconButton` + Lucide icon                                                                                  | Clickable `<div>` or `<svg>`                                        |
| View or mode switch                         | `SegmentedControl`, `Tabs`                                                                                  | Styled button row when a known switch component fits                |
| Single-line text                            | `Input`                                                                                                     | Raw `<input type="text">`                                           |
| Multi-line text                             | `Textarea`                                                                                                  | Styled contenteditable                                              |
| Continuous long-form content                | `Prose`                                                                                                     | Paragraphs with ad hoc margins                                      |
| Decorative or semantic icon                 | `Icon`                                                                                                      | Raw Lucide SVG with arbitrary sizing                                |
| Search                                      | `SearchInput`                                                                                               | Input plus custom clear icon without library behavior               |
| Password                                    | `PasswordInput`                                                                                             | Raw password input plus custom reveal button                        |
| Numeric value                               | `NumberInput`                                                                                               | Raw number input when stepping or formatting is needed              |
| Prefix/suffix field                         | `InputGroup`                                                                                                | Nested absolute-positioned spans                                    |
| Single choice from options                  | `Select`                                                                                                    | Raw `<select>`                                                      |
| Searchable single choice                    | `Combobox`                                                                                                  | Select plus separate search field                                   |
| Free text with suggestions                  | `Autocomplete`                                                                                              | Raw input with an unmanaged suggestion panel                        |
| Multiple choices                            | `MultiSelect`                                                                                               | Checkbox list presented as a dropdown                               |
| Hierarchical choice                         | `TreeSelect`                                                                                                | Flat select with indented text                                      |
| People from an organization hierarchy       | `PeoplePicker`                                                                                              | Reusing `TreeSelect` for people or flattening members ad hoc        |
| Boolean setting                             | `Switch`                                                                                                    | Checkbox styled as a switch                                         |
| Multiple booleans                           | `CheckboxGroup`                                                                                             | Independent uncontrolled checkboxes                                 |
| Mutually exclusive choices                  | `RadioGroup`                                                                                                | Buttons pretending to be radio controls                             |
| Date or date range                          | `DatePicker`, `DateRangePicker`                                                                             | Native date input when localized behavior is required               |
| File upload                                 | `Upload`, `FileInput`                                                                                       | Bare file input                                                     |
| Tag entry                                   | `TagInput`                                                                                                  | Comma-separated text parsed ad hoc                                  |
| Page hierarchy                              | `PageBreadcrumb`                                                                                            | Custom slash-joined text or duplicated parent-page actions          |
| Custom breadcrumb structure                 | `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator` | Rebuilding a standard page path instead of using `PageBreadcrumb`   |
| Page sections                               | `Tabs`                                                                                                      | Custom tab buttons without ARIA state                               |
| Paging                                      | `Pagination`                                                                                                | Previous/next buttons with custom page math                         |
| Step workflow                               | `Stepper`                                                                                                   | Numbered div sequence                                               |
| Main product navigation                     | `AppShell`, `PrimaryNavigation`, `Sidebar`, `NavMenu`, `NavigationMenu`                                     | Hand-built shell, icon rail or menu                                 |
| Command launcher                            | `CommandPalette`                                                                                            | Modal plus raw input                                                |
| Modal task                                  | `Dialog`                                                                                                    | Raw `<dialog>` or fixed-position div                                |
| Destructive confirmation                    | `AlertDialog`                                                                                               | Dialog with inconsistent confirmation behavior                      |
| Side detail or filter panel                 | `Drawer`                                                                                                    | Custom sliding panel                                                |
| Contextual panel                            | `Popover`                                                                                                   | Absolutely positioned div                                           |
| Hover preview                               | `HoverCard`                                                                                                 | Tooltip containing interactive content                              |
| Short help                                  | `Tooltip`                                                                                                   | `title` attribute for essential guidance                            |
| Action menu                                 | `DropdownMenu`                                                                                              | Raw popup menu                                                      |
| Right-click actions                         | `ContextMenu`                                                                                               | Custom event listener plus popup                                    |
| Page or block message                       | `Alert`                                                                                                     | Color-only banner div                                               |
| Temporary result                            | `Toast`                                                                                                     | Alert appended permanently to the page                              |
| Stacked notifications                       | `StatusToastStack`                                                                                          | Multiple independently positioned toasts                            |
| Determinate progress                        | `Progress`                                                                                                  | Custom percentage bar                                               |
| Loading placeholder                         | `Skeleton`                                                                                                  | Blank area with no state                                            |
| Empty result                                | `EmptyState`                                                                                                | Centered text only                                                  |
| Static table                                | `Table`                                                                                                     | Grid of divs                                                        |
| Data-rich table                             | `DataGrid`                                                                                                  | Hand-built sorting/filtering/selection                              |
| KPI mini trend                              | `Sparkline`                                                                                                 | Full chart axes inside a metric card                                |
| Time series and multi-series trend          | `LineChart`                                                                                                 | Decorative sparklines when axis reading matters                     |
| Category comparison and ranking             | `BarChart`                                                                                                  | Pie or donut charts for many categories                             |
| Small composition                           | `DonutChart`                                                                                                | Pie charts with more than six categories                            |
| Quota, SLA and completion range             | `RadialGauge`                                                                                               | Multi-series comparisons inside one gauge                           |
| Filters                                     | `FilterBuilder`                                                                                             | Unstructured form controls                                          |
| Column configuration                        | `ColumnSettings`                                                                                            | Per-table bespoke menu                                              |
| Saved table views                           | `SavedViews`                                                                                                | Local string hacks without a stable view model                      |
| Batch row action                            | `BulkActionBar`                                                                                             | Floating buttons disconnected from selection                        |
| Hierarchical data                           | `TreeView`                                                                                                  | Recursive div list                                                  |
| Activity or history                         | `Timeline`                                                                                                  | Unordered list with decorative borders                              |
| Field/value summary                         | `DescriptionList`                                                                                           | Two-column div soup                                                 |
| Status label                                | `Badge`, `Tag`, `StatusDot`                                                                                 | Color-only text                                                     |
| Identity                                    | `Avatar`, `AvatarGroup`                                                                                     | Image with ad hoc fallback                                          |
| Content container                           | `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`                           | Nested rounded div blocks                                           |
| Workspace atmosphere                        | `Backdrop` with `none`, `ambient`, `grid` or `grain`                                                        | Custom mesh, aurora, orbital or perspective backgrounds             |
| Layered panel material                      | `Surface` with `plain`, `raised` or restricted `glass`                                                      | Per-card blur, shadows or texture overlays                          |
| Custom product media                        | `MediaBackdrop` with real product screenshots                                                               | Bundled technology illustrations as defaults                        |
| Agent prompt                                | `AgentInput`                                                                                                | Textarea plus recreated model controls                              |
| AI media generation composer                | `AICreationInput`                                                                                           | Rebuilding prompt, references and output settings ad hoc            |
| Chat history                                | `ChatThread`, `ChatMessage`                                                                                 | Message divs with custom roles                                      |
| Message actions                             | `MessageActions`                                                                                            | Per-message copy/retry buttons                                      |
| Reasoning display                           | `ReasoningPanel`                                                                                            | Collapsible preformatted text                                       |
| Tool execution                              | `ToolCall`, `ToolResult`                                                                                    | Generic status card                                                 |
| Source citations                            | `Citation`                                                                                                  | Footnote links without source semantics                             |
| Attachments                                 | `AttachmentList`                                                                                            | File-name text list                                                 |
| Follow-up suggestions                       | `SuggestionList`                                                                                            | Button row with no prompt relationship                              |
| AI clarification or structured choice       | `ClarificationPrompt`                                                                                       | Using `SuggestionList` when the user must select values and confirm |
| Tool approval or permission request         | `ApprovalRequest`                                                                                           | Pretending `ToolCall` already provides a complete approval flow     |
| AI plan approval                            | `PlanReview`                                                                                                | Using a read-only Stepper when execution requires user approval     |
| AI model comparison and switching           | `ModelSelector`                                                                                             | `Select` when model descriptions, context windows or badges matter  |
| AI context or token usage                   | `ContextMeter`                                                                                              | Generic `Progress` when the value means AI context consumption      |
| AI evaluation run summary                   | `RunOverview`                                                                                               | Generic metric cards without run lifecycle or harness semantics     |
| Agent execution trace                       | `TraceViewer`                                                                                               | Flattened logs, generic Timeline, or one nested ToolCall only       |
| Evaluation or case result summary           | `EvaluationSummary`                                                                                         | Building a scorer editor or full comparison workspace               |
| Image and visual media collection           | `MediaGrid` with `grid` or `masonry`                                                                        | Custom columns, guessed image ratios, or nested Card grids          |
| Document and report collection              | `DocumentList` with `list` or `cards`                                                                       | Treating reports and files as generic `List` rows                   |
| People and team collection                  | `List` with `Avatar` / `AvatarGroup`                                                                        | Reusing `DocumentList` for identities                               |

## Compound Components

Compound components must remain composed rather than flattened into custom markup:

- Page header navigation: use `PageBreadcrumb` with `items`, and `back` when a parent-page return entry is needed.
- Breadcrumb: `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator`
- Card: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`
- Dialog and Drawer families: use the exported trigger, content, header, title, description, footer, and close parts that match the component
- Menu and select families: preserve the exported trigger, content, item, group, label, separator, and indicator parts
- AppShell: preserve `ThemeProvider`, skip link, accessible main target, mobile focus handling and sidebar trigger contracts

## Component Boundaries

- `Select`: finite, known single-value choice.
- `AICreationInput`: generative media composer for prompt, reference media, `@` subjects, model, composite output settings, generation count and credits. Use `AgentInput` instead when the task is agent execution rather than media generation.
- `ClarificationPrompt`: structured single or multiple choice inside an AI conversation. Use `SuggestionList` only for immediate follow-up actions.
- `ApprovalRequest`: explicit authorization for a side-effectful operation. Use `AlertDialog` only when approval must block the whole page.
- `PlanReview`: ordered AI execution plan with approve or request-changes actions.
- `ModelSelector`: rich AI model choice that compares names, descriptions, context windows and capability badges. Use `Select` when names are the only meaningful difference.
- `ContextMeter`: non-interactive AI context or token usage with used, reserved and remaining values. Use `Progress` only for generic task or quota completion.
- `RunOverview`: controlled harness run identity, lifecycle, progress and metrics. It does not fetch or subscribe to run data.
- `TraceViewer`: nested Agent execution spans with tree/detail navigation, inputs, outputs, attributes and events. Use `Timeline` for linear history and `ToolCall` for one tool call.
- `EvaluationSummary`: lightweight verdict, score, metrics and failure reason. It does not own scorer definitions, baseline comparison or case editing.
- `Prose`: long-form content container with paragraph, heading, list, quote and code rhythm. Use `Text` for short product copy.
- `Icon`: shared Lucide sizing, stroke and accessibility contract. Use `IconButton` when the icon performs an action.
- `Combobox`: searchable selection where users know the desired option.
- `Autocomplete`: free-form input with suggestions.
- `PeoplePicker`: organization-aware single or multiple person selection. It owns organization browsing, person search, lazy loading and multi-select confirmation. Organizations are navigation and bulk-selection controls, never returned values.
- `DropdownMenu`: actions and commands opened from a trigger.
- `NavigationMenu`: product-level navigation, not a form control.
- `PageBreadcrumb`: standard page path and optional parent-page return. Put it inside `PageHeader` `breadcrumbs` or directly above a nested resource page.
- `Breadcrumb` primitives: custom path presentation only. Do not use them to recreate the standard `PageBreadcrumb` contract.
- `Popover`: interactive contextual content.
- `HoverCard`: richer hover/focus preview with interactive content.
- `Tooltip`: short descriptive text only.
- `Table`: semantic display with light structure.
- `DataGrid`: sorting, filtering, selection, column state, and large data workflows.
- `LineChart`: controlled quantitative series with time or category scale, visible axes and keyboard data navigation.
- `BarChart`: discrete category comparison, grouped or stacked series and horizontal labels when needed.
- `DonutChart`: no more than six categories; aggregate overflow into a localized “Other” slice.
- `RadialGauge`: one range-bound value with an explicit min and max.
- `Sparkline`: a supplementary KPI trend, never the authoritative place to read exact values.
- `MediaGrid`: image-led collections. `grid` uses consistent cover crops; `masonry` must measure actual card heights with `ResizeObserver`, round-robin the initial set, and place appended items in the currently shortest measured column.
- `DocumentList`: document and report metadata collections. Use `list` for scanning and `cards` when descriptive metadata needs more space.
- `AppShell` classic: global header plus contextual sidebar.
- `AppShell` three-column: `primarySidebar` with `PrimaryNavigation` plus contextual `Sidebar`.

## Page Recipes

Use recipes as copyable, docs-local page compositions, not as new runtime
components by default.

- AI chat workspace: conversation history, `ChatThread`, `AgentInput`,
  `ModelSelector`, `ContextMeter`, attachments and follow-up suggestions.
- Agent task console: `PlanReview`, `ToolCall`, `ToolResult`, `Timeline`,
  `Progress` and a compact execution-status sidebar.
- AI creation studio: `AICreationInput`, prompt/reference guidance and `MediaGrid`
  for recent outputs.
- Agent evaluation harness: `RunOverview`, `TraceViewer`, `EvaluationSummary`,
  `DataGrid` for cases and existing filters/controls for the surrounding run page.
- SaaS dashboard: metric Cards, `Table`, `Timeline`, `List` and compact workspace
  status panels.
- SaaS settings: `Field`, `Input`, `Textarea`, `Select` and `Switch` with
  React Hook Form and Zod at the application layer. Do not recreate a form engine.
- SaaS team: `DataGrid`, role badges, seat `Progress` and member `List`.
- SaaS data list with detail: scannable `Table` or `DataGrid` plus
  `DescriptionList`, `Timeline` and status metadata.
- SaaS empty workspace: `EmptyState`, `CheckList`, `List` and a short path to the
  first successful action.
- Keep recipe-only wrappers in documentation or application code. Add a public
  runtime component only when the composition has a stable API, repeated product
  demand and contract-level behavior that cannot be expressed by composition.
- Starter templates should use focused package entrypoints and Monoform layout
  primitives. Do not add a second CSS framework or template-specific design system.

## Visual Rules

- Read [visual-language.md](visual-language.md) before choosing layout, Card, background or navigation styling.
- Use Monoform tokens and CSS variables instead of hard-coded project colors when extending the system.
- Standard Cards use `--mf-radius-xl` (`18px`); `Surface` and medium panels use `--mf-radius-lg` (`14px`).
- `Card` owns its border and directional SVG corner layer. Never add `border`, `ring`, `outline`, `rounded-*`, shadow-as-ring or another bordered rounded wrapper.
- Preserve the `canvas -> surface -> surface-2 -> surface-3 -> surface-4` ladder instead of substituting framework gray scales.
- Preserve SegmentedControl's dark `#0a0a0a / #232323 / #363636 / #1e1e1e` treatment and flat light treatment.
- DataGrid uses a `14px` outer border; Table, FilterBuilder, ColumnSettings and SavedViews use `12px`. Do not force Card borders onto them.
- Do not override core component geometry or shadows unless the product has a documented visual requirement.
- Do not create nested cards or decorative wrappers that merely repeat Monoform surfaces.
- Preserve the library's light/dark themes, density, focus rings, keyboard behavior, and localized defaults.
- Use `BotAvatar` with the default `mono-flat` material for Monoform agent identity. Keep the silhouette free of material, lighting, shadow, projection, and thickness; invert only the body and eye colors between light and dark themes.
- Keep `PageBreadcrumb` on the canvas with no Card or Surface wrapper. Parent links remain links, the final item is the current page, and the optional return entry uses the built-in left chevron and 1px divider.
- Prefer icons from the project's existing icon library, normally Lucide, inside `IconButton`.
- Do not combine Monoform components with an unrelated gradient-heavy, glass-heavy or sci-fi visual layer.

## Verification

- Confirm each interactive element either imports a Monoform component or has a `component-exception` comment.
- Run TypeScript and the project's tests.
- Inspect the rendered UI at desktop and mobile widths when the task changes layout or interaction.
- Report Beta or Experimental component use when it affects production behavior.
