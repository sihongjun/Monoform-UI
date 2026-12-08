# Monoform Charts

Use `@monoform-ui/react/charts` for quantitative charts in dashboards and data
products. Charts explain trend, comparison, composition, distribution and range.
They do not replace `DataGrid` or `Table` for exact values, sorting and export.

## Component Boundaries

- `Sparkline`: supplemental KPI trend; no axes, no legend and no exact-value workflow.
- `LineChart`: time or category trend with axes, optional area, multi-series legend and keyboard point navigation.
- `BarChart`: discrete category comparison, grouped or stacked, vertical or horizontal.
- `DonutChart`: no more than six categories; aggregate overflow into a localized “Other” slice.
- `RadialGauge`: one range-bound value. Do not mix multiple metrics in one gauge.
- Use `DataGrid` or `Table` when exact values or detailed comparison are the primary task.

## Composition

- Charts render the plot only. Use `Card`, `Surface`, `PageHeader`, `SegmentedControl` and existing layout primitives around them.
- Do not create a chart-specific container or card design system.
- Use `Skeleton`, `EmptyState` and `Alert` for loading, empty and error states.
- Use responsive layout tracks so peer charts align titles, controls and horizontal separators within 1px.

## Visual Rules

- No gradients, glow, 3D, outer shadow, decorative texture or chart-junk labels.
- Default line stroke: `1.5px`; emphasis line: `2px`.
- Area fill opacity: 8–12%.
- Grid lines: sparse, `1px`, `--mf-border-soft`.
- Axis labels: caption or label type role; never display-scale text.
- Series colors come from `--mf-chart-series-1` through `--mf-chart-series-6`.
- Semantic success, warning and danger colors are reserved for semantic series.
- Do not accept arbitrary per-series hex colors from consumers.
- Do not wrap repeated charts in nested Cards.

## Data Rules

- `null` is a missing value; line series break at the gap.
- `NaN` and `Infinity` map to missing values with a development warning.
- Bar and line domains include zero when the chart type requires a meaningful baseline.
- Donut values must be positive; non-positive values are ignored.
- Gauge values clamp to `min` and `max`.
- The library renders controlled data only. It does not fetch, aggregate, query or cache data.

## Accessibility

- Every chart needs an explicit accessible name.
- Provide a visually hidden data table or equivalent accessible summary.
- Interactive charts use arrow keys to move across points or categories and Escape to close the tooltip.
- Do not rely on color alone. Preserve labels, values and semantic tone in the legend and summary.
- All chart pages must pass Axe in light and dark themes at desktop and mobile widths.

## Verification

- Test empty, loading, partial-data, negative-value, overflow-category and clamping behavior.
- Test keyboard focus, arrow navigation and tooltip disclosure.
- Test 1200px, 768px and 390px widths without horizontal overflow.
- Test all brand color schemes, light and dark themes, and comfortable and compact density.
- Keep `charts` in its own entrypoint and verify `core` does not load chart dependencies.
