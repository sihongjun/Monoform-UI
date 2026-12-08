# Monoform UI Current Visual Language

Use this reference together with `component-selection.md`. A screen is not compliant merely because it imports Monoform components. Its surfaces, hierarchy, spacing, color and motion must also follow these rules.

## Design Position

Monoform is an enterprise, data-dense and AI-native product system. The visual direction is Ambient Material:

- Content first, with low visual noise.
- Neutral canvases, solid surfaces and restrained tonal hierarchy.
- One semantic brand accent scheme at a time. Ember `#ff5500` is the default; Cobalt, Jade, Magenta and Olive are approved alternatives.
- Material depth from borders and subtle highlights, not decorative shadows.
- Motion only when it communicates state or spatial hierarchy.

Do not infer an unapproved brand palette, glass-heavy marketing style or sci-fi theme from the words "AI", "agent" or "future". Keep success, warning, danger and informational colors independent from the selected brand scheme.

## Surfaces And Cards

- Regular `Card`, metric cards and data panels use a solid `--mf-surface-2` background.
- Dark Cards use the directional border implemented by `CardCornerBorder`: lighter top and left, darker bottom and right.
- Light Cards use a soft native hairline border and no outer shadow.
- Do not add `box-shadow`, backdrop blur, full-card images, glow gradients or decorative noise to a regular Card.
- `Card` is the sole owner of its border, radius and directional SVG corner layer.
- Do not add native `border`, `ring`, `outline`, gradient-border utilities, pseudo-element borders or ring-style box shadows to a Card.
- Do not wrap a Card in another rounded bordered container. Use spacing, section bands or dividers for grouping.
- Do not add Tailwind `rounded-*` utilities to a Card. Its radius is always `--mf-radius-xl` (`18px`).
- The dark Card SVG uses a `0.5px` stroke inset. Its path radius is the CSS corner radius minus `0.5px`; do not change the SVG to use the full CSS radius directly.
- Light mode intentionally hides the SVG corner layer and uses one native 1px hairline border.
- `Surface preset="plain"` is the default panel.
- `Surface preset="raised"` is for a small number of panels that need clearer hierarchy. It uses a faint top highlight and no outer projection.
- `Surface preset="glass"` is restricted to navigation layers, command palettes, dialogs, floating tools and showcase surfaces.
- Deprecated texture presets are `signal`, `etched`, `spotlight` and `matrix`. Do not use them for new product UI.
- Do not place cards inside cards unless the outer element represents a real task boundary and the inner element is a repeated item.

## Radius System

Use the library radius tokens. Do not invent a second radius language.

| Element                                      | Token            | Value  |
| -------------------------------------------- | ---------------- | ------ |
| Standard `Card`                              | `--mf-radius-xl` | `18px` |
| `Surface`, sidebar shell and medium panels   | `--mf-radius-lg` | `14px` |
| Inputs, buttons, menus and standard controls | `--mf-radius-md` | `10px` |
| Compact chips, small labels and dense items  | `--mf-radius-sm` | `6px`  |

- The standard Card radius is always `18px`.
- Do not replace Card radius with `12px`, `16px`, `20px`, `24px`, pill radii or framework defaults.
- Do not mix a sharp Card system with pill controls unless a real design requirement explicitly defines that exception.
- Product code should use `Card`, `Surface`, `Button`, `Input`, `SegmentedControl` and other Monoform components instead of recreating these radii.

## System Surface Ladder

Use the semantic token ladder as the single source of truth.

| Token            | Dark      | Light     | Typical use                                      |
| ---------------- | --------- | --------- | ------------------------------------------------ |
| `--mf-canvas`    | `#121212` | `#fdfdfd` | Work area, page canvas                           |
| `--mf-surface`   | `#181818` | `#f9f9f9` | Contextual sidebar, secondary navigation         |
| `--mf-surface-2` | `#1e1e1e` | `#ffffff` | Standard Card, primary panels, primary icon rail |
| `--mf-surface-3` | `#242424` | `#f2f2f2` | Nested control surface, light-mode primary rail  |
| `--mf-surface-4` | `#2a2a2a` | `#ffffff` | Elevated selected control token                  |

- Dark mode moves from darker work area to lighter navigation layers.
- Light mode reverses the three-column navigation hierarchy: primary rail `--mf-surface-3`, contextual sidebar `--mf-surface`, work area `--mf-surface-2`.
- Keep one token step between neighboring shell layers. Do not use arbitrary grays between steps.
- The dark SegmentedControl track is `#0a0a0a`; its selected item uses the current near-black selected surface, approximately `#232323`, not the raw `surface-4` token.
- Do not replace the ladder with slate, zinc, purple-tinted or warm-gray palettes.

## Backgrounds

`Backdrop preset="none"` is the default for product workspaces.

Use backgrounds only for a specific hierarchy purpose:

- `ambient`: one low-amplitude radial field behind a hero, AI composer or showcase region.
- `grid`: low-contrast structural grid with edge masking.
- `grain`: nearly invisible material texture.

Rules:

- Use at most one ambient field per screen.
- Do not place ambient gradients behind tables, forms, settings pages or long prose.
- Use `motion="drift"` only when living atmosphere is useful. It must remain static under reduced motion.
- Do not use `blueprint` for new layouts. It remains only as a deprecated compatibility alias.
- Do not use `orbital-field`, `monolith-field`, `signal-lattice` or `optical-fog` as product defaults. Prefer product UI or custom brand-owned media.
- `MediaBackdrop` is for real screenshots or brand-owned media, not generic technology illustrations.

## Tonal Hierarchy

Three-column AppShell hierarchy:

| Area               | Dark             | Light            |
| ------------------ | ---------------- | ---------------- |
| Work area          | `--mf-canvas`    | `--mf-surface-2` |
| Contextual sidebar | `--mf-surface`   | `--mf-surface`   |
| Primary icon rail  | `--mf-surface-2` | `--mf-surface-3` |

Use one token step between neighboring areas. Do not introduce new arbitrary grays when an existing semantic token fits. The exact token values are listed in System Surface Ladder above.

## Application Shells

Preserve both layouts.

### Classic Shell

- Header plus contextual `Sidebar`.
- Use for products with global navigation, search, account controls or global actions.
- The left sidebar may be collapsible.

### Three-Column Shell

- No top header.
- `PrimaryNavigation` rail: `64px`, icons only.
- Contextual `Sidebar`: `248px`, fixed expanded state.
- Work area fills remaining width.
- Use for focused workspaces with stable top-level product areas.
- On mobile, keep the icon rail visible and open the contextual sidebar as a contained drawer.

Do not build a custom sidebar, icon rail or mobile navigation when these AppShell patterns fit.

## Page Navigation

- Use `PageBreadcrumb` for standard page hierarchy and optional return-to-parent navigation.
- Pass `PageBreadcrumb` through `PageHeader` `breadcrumbs` when the page has a standard header. For nested resource cards or detail surfaces without `PageHeader`, place it directly above the content.
- Keep the component unframed on the canvas. Do not wrap it in `Card`, `Surface`, a bordered bar or a pill container.
- Render the optional return entry as a plain text link with the built-in left chevron, followed by one sparse 1px vertical divider.
- Keep intermediate items as links and the final item as the non-linked current page. Do not render a second standalone parent-page button beside the breadcrumb.
- Keep standard page paths to five levels or fewer. Use the lower-level `Breadcrumb` family only when the path structure itself is custom.

## Controls

- Use `Button` and `IconButton` for actions.
- Use `SegmentedControl` for mode switching and compact filters.
- Every visible control in one horizontal row MUST have exactly the same computed outer border-box height and centerline. A 1px mismatch is a defect.
- Equal outer boxes are not enough for adjacent switches. Their visible geometry MUST also match: component family, inner fill height, inset, border, padding and radius. Prefer two `SegmentedControl` instances for neighboring segmented mode switches instead of pairing one with an icon button.
- Apply the invariant across `Button`, `IconButton`, `SegmentedControl`, inputs, selects, tabs, pagination, toolbar controls and component-specific icon controls.
- Use one `ControlSize` or inherited density for the entire row. Do not mix `sm`, default and `lg` controls, and do not combine hard-coded adjacent heights such as `30px`, `32px` and `34px`.
- Set `height` and `min-height` from the same row token. A local toolbar may define one derived token, such as `max(28px, calc(var(--mf-control-height) - 6px))`, but every control in that toolbar must use it.
- Inside compact AI composer or agent toolbars, a single-value `Select` that displays the current model or parameter MUST size to the visible value plus fixed padding and reserved icon space. Keep `justify-content: flex-start`, place the chevron out of flow at the inline end, and do not use `space-between` or `margin-left: auto` to create flexible empty space. This override MUST remain local to the composer; standalone form `Select` controls remain full width.
- A bare `Select` defaults to `width="auto"`; `Select` inside `Field` automatically uses `width="full"`. Filter bars and toolbar clusters MUST keep content-sized controls unless the control occupies a deliberate grid column. Never stack multiple `100%` filter selects into a vertical column as a substitute for a responsive filter layout.
- Multi-option `SegmentedControl` instances stay on one row at narrow widths and scroll locally. Do not wrap them into a fixed-height grid that compresses touch targets below 24px.
- Horizontally overflowing tables and code samples MUST be keyboard-focusable and accessibly named so keyboard users can scroll them.
- `PeoplePicker` is a form control: its trigger uses the active control height and fills its field container. Desktop uses a two-pane Popover with an organization tree and person list; mobile uses a Drawer with organization-to-people navigation. Keep the trigger, search, footer actions and any adjacent form controls on the same control-size and height contract.
- Harness modules (`RunOverview`, `TraceViewer`, `EvaluationSummary`) are solid data surfaces with 14px module radius, 1px separators and no Card overlay or outer shadow. Trace uses a desktop tree/detail split and a mobile span-to-detail flow.
- `AICreationInput` uses one local control-height token across mode, model, composite output, count, mention and send controls. Its composite output trigger must summarize the active ratio and resolution as one value, while the Popover owns ratio, resolution, dimensions and aspect-lock editing.
- Verify outer height and inner segmented-item height equality in comfortable and compact density, light and dark themes, and both desktop and mobile layouts.
- Use `Field` for labels, descriptions and errors.
- Preserve focus rings and keyboard behavior. Do not remove outlines without an equivalent accessible focus state.

## Typography

- Use the Monoform type tokens: `--mf-font-xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`.
- Use `--mf-line-tight` for display headings, `--mf-line-heading` for section headings, `--mf-line-body` for UI copy and `--mf-line-prose` for long-form content.
- Letter spacing is `0` through `--mf-letter-spacing`. Do not introduce negative tracking or arbitrary per-component letter spacing.
- Product UI text has no first-line indentation. Long-form `Prose` may opt into `indent` with a `2em` first-line indent.
- Use `Prose` only for continuous long-form content. Do not use it around form fields, tables, cards or short labels.
- Keep long-form reading width constrained by `--mf-prose-measure`; paragraphs use `--mf-space-3`, sections use `--mf-space-6`.

## Content Economy And Scale

- Read [scales-content-alignment.md](scales-content-alignment.md) before changing spacing, type roles, control sizing, repeated modules or generated copy.
- Optimization tasks must not add unsolicited visible headings, subtitles, descriptions or helper copy.
- Spacing uses semantic relationship roles; do not scatter raw pixel values through components.
- Font sizes are optical. Icons, radii, borders and colors do not use a spacing grid.
- Peer modules in one visual row must align equivalent baselines, content starts and dividers within 1px. Use shared layout tracks, not per-module offsets.

## Icons

- Use `Icon` for decorative or semantic Lucide icons and `IconButton` when the icon is an action.
- Icon sizes are `xs` 12px, `sm` 14px, `md` 16px, `lg` 20px and `xl` 24px through `--mf-icon-size-*`.
- Default `strokeWidth` is `1.5`. Use `2` only for explicit emphasis.
- Omit `label` for decorative icons; Monoform hides them from assistive technology automatically. Provide `label` when the icon conveys standalone meaning.
- Icons remain vertically centered with adjacent text and never become the only clickable element outside `IconButton`.

## SegmentedControl

Preserve the current component geometry and surface treatment:

- Container: `height: var(--mf-control-height)`, inline flex, `3px` padding, `2px` gap, `--mf-radius-md` (`10px`), `1px` soft border.
- Item: fills the container content box, uses a `6px` radius and keeps a transparent inactive background. Do not give items an independent fixed height.
- Dark track: `#0a0a0a`.
- Dark selected item: `#232323` background with transparent native border.
- Dark selected directional overlay: top and left `#363636`, bottom and right `#1e1e1e`.
- Light track: `--mf-surface-3` (`#f2f2f2`).
- Light selected item: `--mf-surface-4` (`#ffffff`), no visible directional overlay, no shadow.
- Do not add outer glow, box shadow, pill radius, gradient, or a second outline.
- Do not compensate the directional overlay with extra padding beyond the component's built-in `1px` selected-item adjustment.

## Data-Dense Product UI

- Use `DataGrid`, `Table`, `FilterBuilder`, `ColumnSettings` and `SavedViews` for data workflows.
- Data surfaces remain solid and low-noise.
- Use 1px separators and spacing to group information. Do not turn every row into a Card.
- Do not place ambient motion, image backgrounds or heavy blur behind data.
- Search, filter, export and column controls in one toolbar must share a stable height.
- Charts use the strict rules in [charts.md](charts.md): solid surfaces, semantic series colors, sparse grid lines, thin paths and no gradients, glow, 3D or decorative motion.

### Collection Layouts

- Use `MediaGrid` for image-led collections. Standard grid mode uses consistent cover crops; masonry mode uses actual measured item heights.
- Never fabricate masonry heights from assumed image aspect ratios. Use `ResizeObserver`, round-robin the initial visible set across columns, then place newly appended items in the currently lowest measured column.
- Use `DocumentList` for documents, reports and files with metadata. Keep file type, size, updated time, owner and status in a stable reading order.
- Use `List` for compact summaries and people/team rows with Avatar or StatusDot. Use `AttachmentList` for conversation attachments, `Timeline` for activity, `TreeView` for hierarchy, and `Table`/`DataGrid` for column comparison.
- Do not wrap repeated media or document items in nested Cards. Collection ownership provides the surface and separators.

### Data Module Borders

Use the component-specific borders instead of automatically applying Card styling.

- `DataGrid` outer container: `1px` `--mf-border-soft`, `--mf-radius-lg` (`14px`), solid `--mf-surface-2`.
- `DataGrid` toolbar: `1px` bottom `--mf-border-soft`.
- `DataGrid` header: `36px` high, solid `--mf-surface-3`, `1px` bottom `--mf-border`.
- `DataGrid` rows: `42px` high, solid `--mf-surface-2`, `1px` bottom `--mf-border-soft`; the last row has no bottom separator.
- `DataGrid` footer: `1px` top `--mf-border-soft`.
- `Table` wrapper: `1px` `--mf-border-soft`, `12px` radius, solid `--mf-surface-2`.
- `FilterBuilder`, `ColumnSettings` and `SavedViews`: `1px` `--mf-border-soft`, `12px` radius, solid Monoform surfaces.
- Do not apply the Card directional corner overlay to DataGrid or Table by default.
- Do not add outer shadows, double borders, glass blur or decorative gradients to data modules.
- Do not replace row separators with fully bordered cells or turn every data row into an isolated card.
- Nested data controls use `--mf-surface-3` for header/tool rows and `--mf-surface-2` for editable or scannable content.

## Feedback

- Use `StatusToastStack` for stacked success, warning, error and info notifications.
- Use `Alert` for persistent block-level messages.
- Use `Dialog` and `AlertDialog` for blocking decisions.
- Use `Progress`, `Skeleton` and `EmptyState` for their specific states.
- Feedback colors come from semantic tokens, not arbitrary hues.

## Motion

- Motion must communicate hierarchy, feedback, state transition or storytelling.
- Use transform and opacity rather than layout properties.
- Respect `prefers-reduced-motion`.
- Do not add infinite animated gradients, floating cards or glowing borders to dense product screens.
- `BotAvatar` defaults to Mono Flat: a borderless pure-color silhouette with no texture, lighting, shadow, projection, or perceived thickness. Light mode uses a black body with white eyes; dark mode inverts to a white body with black eyes. Use `material="mono-chrome"` only when the silver material is explicitly requested.

## Visual Drift Rejection

Do not produce these patterns unless the user explicitly requests and justifies them:

- Purple or blue AI mesh gradients.
- Neon outer glows.
- Glassmorphism on every card.
- Large orbital, monolith or perspective-grid illustrations.
- Full-card photography or stock technology imagery.
- Nested rounded cards used as generic layout containers.
- Multiple competing accent colors.
- Arbitrary radii, including non-token Card radii, shadows or borders outside the Monoform token system.

## Verification

Before finishing:

1. Check both light and dark themes.
2. Check desktop and mobile navigation behavior.
3. Confirm Cards use the current border and shadow rules.
4. Confirm Cards use the `18px` `--mf-radius-xl` radius.
5. Confirm the dark and light background ladders use the current semantic tokens.
6. Confirm no deprecated background or Surface presets were introduced.
7. Confirm dense controls align by height.
8. Report the components and AppShell layout pattern used.
