# Monoform Scales, Content Economy, And Alignment

Read this reference for product UI work involving layout, spacing, typography,
component sizing, AI-generated copy, repeated modules, dividers, or visual
alignment.

## Scale Systems

Use separate scales for separate jobs. Do not force every visual property onto an
8px grid.

- Layout spacing uses a 4px base grid and an 8px macro rhythm.
- Control outer geometry uses a 4px grid.
- Typography uses an optical type scale.
- Line heights follow a 4px vertical rhythm where practical.
- Icons use optical sizes: 12, 14, 16, 20 and 24px.
- Radii retain the existing 6/10/14/18px system.
- Borders remain 1px and focus rings remain 2px.
- Color uses semantic roles and contrast requirements, not pixel steps.

Do not force font sizes, colors, icons, radii or borders into 8px increments.

## Semantic Space Roles

Use semantic roles before raw spacing tokens.

| Role        | Comfortable | Compact | Use                                                    |
| ----------- | ----------: | ------: | ------------------------------------------------------ |
| inline      |         4px |     4px | Icon and label, status dot and text                    |
| compound    |         8px |     8px | Label and control, title and description, button group |
| group       |        12px |     8px | Related list items and strongly associated content     |
| block       |        16px |    12px | Heading group to body, field to field, content block   |
| panel-inset |        24px |    20px | Content to Card or panel boundary                      |
| section     |        32px |    24px | Peer modules and page sections                         |
| page        |        48px |    32px | Top-level page bands                                   |

The normal in-panel hierarchy is:

```text
inline < compound < group < block < panel-inset
```

For example, a Card normally uses 24px inset, 16px from its heading group to the
main content, and 8-12px between related content items.

Data-dense surfaces may use full-bleed rows and separators instead of panel
padding. Do not add outer padding that reduces useful data width.

## Typography

Use the semantic type roles:

- micro: 10px
- caption: 11px
- label: 12px
- body: 14px
- subtitle: 16px
- title: 20px
- heading: 28px
- display: 38px

Use explicit line-height roles rather than multiplying every font size by the
same factor:

- caption and label: 16px
- body: 20px
- paragraph and subtitle: 24px
- title: 28px
- heading: 32px
- display: 44px

Remove raw 8px, 9px, 13px, 15px and 18px component text unless a named optical
exception is required.

## Control Geometry

Use one control-size ladder:

- small: 32px
- comfortable default: 40px
- compact default: 32px
- large: 48px

All controls in a horizontal row must use the same computed outer height and
centerline. Do not mix hard-coded adjacent heights.

On narrow screens, a multi-option `SegmentedControl` keeps one row and scrolls
locally. Never place it in a fixed-height multi-row grid that reduces an option
below the 24px touch-target minimum.

Keyboard users must be able to focus and scroll horizontally overflowing code,
preformatted text, tables and equivalent data regions.

## Content Economy

Optimization, polish, redesign and page-refactor requests are structural and
visual work, not content-generation requests.

- Preserve existing visible product copy by default.
- Do not add headings, subtitles, descriptions, helper copy, marketing copy or
  explanatory sentences unless they provide necessary operational information.
- Do not add copy merely to make a block feel complete.
- Do not write meta copy such as "used to manage", "supports", "helps users" or
  "provides" into product interfaces.

New visible copy is allowed only for one of these reasons:

- destructive or irreversible consequences;
- permissions, constraints, units, format or prerequisites;
- error, empty, unavailable or disabled-state explanation;
- a title that is genuinely ambiguous without clarification;
- an explicit user request for new copy.

When copy is added, list it explicitly in the result. Never add it silently.

`CardDescription` and `PageHeader description` are optional decision-support
slots. They are not default partners for every title.

## Cross-Module Alignment

Peer modules in the same visual row must share layout tracks.

- Equivalent title baselines, content starts, control centerlines, horizontal
  separators and vertical dividers must align within 1 CSS pixel.
- Align only equivalent semantic landmarks. Do not force every internal line in
  modules with different content structures to align.
- Use shared CSS Grid tracks, subgrid or named semantic heights.
- Do not fix alignment with `translate`, per-module margins or placeholder copy.
- Use the parent grid to establish vertical dividers and shared column gutters.
- Use the same border side, width and box model for equivalent dividers.

On stacked mobile layouts, cross-column alignment checks no longer apply. Internal
alignment and spacing contracts still apply.

## Verification

Browser geometry tests must verify:

- control outer heights and centerlines;
- Card inset > heading-to-content gap > related-item gap;
- equivalent horizontal lines align within 1px;
- equivalent vertical lines align within 1px;
- peer title baselines align within 1px;
- no horizontal overflow at 390px;
- light/dark and comfortable/compact combinations;
- no unsolicited visible copy was introduced.
