# Monoform Component Documentation Contract

Read this reference when adding, changing, reviewing, or documenting any public
component, pattern, effect, hook, utility, catalog entry, or component-reference
page in a Monoform workspace.

## Source Of Truth

Keep documentation responsibilities separated:

- `packages/react/src/catalog.ts`: lightweight runtime machine metadata.
- `apps/docs/src/component-docs/contracts/schema.ts`: documentation contract types,
  completeness levels, validation, and stub policy.
- `apps/docs/src/component-docs/contracts/*.ts`: authored component-specific
  definitions and rules.
- `apps/docs/src/component-docs/registry.tsx`: live examples, size/state matrices,
  and API rows.
- `apps/docs/src/ComponentDoc.tsx`: contract-first page composition.

Do not put long definitions or design guidance into the published runtime catalog.
Do not treat category-level boilerplate as a component definition.

## Non-Negotiable Rules

- Every public catalog entry MUST have an authored contract.
- Tier A components MUST be `complete`.
- AI components MUST never fall back to generated category metadata.
- `stub` means the documentation is explicitly incomplete. A stub must never look
  like a finished component contract.
- Definitions, use cases, alternatives, behavior, keyboard and content rules are
  component-specific. Rewording a category description is not enough.
- Every alternative component must exist in the public catalog.
- New public components must not ship without at least a valid `stub`; production-
  critical or stable components require `complete`.

Current Monoform workspace baseline:

- 146/146 public catalog entries have authored contracts.
- 40/40 Tier A components are `complete`.
- All 22 AI components use authored component-level contracts.
- All five chart components use authored component-level contracts.
- Foundation, advanced forms, data, effects, patterns, hooks and utilities are
  authored at `reference` or higher.
- The current stub count is zero.

## Completeness Levels

| Level       | Required content                                                            |
| ----------- | --------------------------------------------------------------------------- |
| `stub`      | Definition, applicable/avoid scenarios, explicit incomplete-document notice |
| `reference` | Adds component-specific anatomy/behavior/interaction when applicable        |
| `complete`  | Adds content, visual/responsive, related-component, and migration guidance  |

Validation is type-aware:

- UI component and pattern: require anatomy, behavior/states, keyboard/focus.
- Effect: require behavior/states and explicit fallback/reduced-motion behavior.
- Hook or utility: require definition, use boundary, and avoidance rules; do not
  invent Anatomy, keyboard, or focus behavior that does not exist.

## Required Contract Fields

All contracts require:

- `name`
- `definition`
- `useWhen`
- `avoidWhen`
- `keywords`
- `exampleIds`

UI/pattern references also require:

- `anatomy`
- `behavior.model`
- `behavior.states`
- `interaction.keyboard`
- `interaction.focus`

Complete UI contracts also require:

- `content`
- `visual`
- `related`

Use `alternatives` whenever another public component is a more appropriate answer.
State the selection boundary, not only the component name.

## Component Page Order

Render and review component reference pages in this order:

1. Name, one-sentence definition, maturity, documentation level, package entry.
2. Use when, avoid when, alternatives, and related components.
3. Minimal real example.
4. Anatomy, behavior, states, events, keyboard, focus, content, and visual rules.
5. Playground, size/state matrices, and responsive matrix.
6. API and type contract.
7. Full scenarios, boundary/error examples, migration, and related components.

Definition and selection guidance must appear before the main Playground. A user
must be able to decide whether to use a component before configuring it.

## Search And Navigation

- Catalog search MUST match component name, definition, usage scenarios, and
  keywords.
- Search results open the matching component page and expose matched entries.
- Component pages should provide section navigation to selection, example,
  contract, and API sections.
- In-page section navigation must not replace the `#component/Name` route with a
  different hash. Use programmatic scrolling unless the router supports stable
  nested anchors.

## AI Conversation Boundaries

- `SuggestionList` is for follow-up actions that execute immediately.
- `SuggestionList` is not a clarification or decision form.
- `ClarificationPrompt` owns structured single or multiple AI clarification.
- `ApprovalRequest` owns explicit approval or rejection of a side-effectful operation.
- `PlanReview` owns ordered plan approval and change requests.
- `ModelSelector` owns model comparison and switching when context-window or capability metadata matters.
- `ContextMeter` owns read-only AI context or token usage. It is not a generic task or billing progress bar.
- `ToolCall` may display `awaiting-approval`, but authorization must still use `ApprovalRequest`.

## Verification

For documentation changes in a Monoform workspace:

1. Run `pnpm docs:check`.
2. Run the affected component/reference browser tests.
3. Run `pnpm typecheck`.
4. Run `pnpm build` when page structure, rendering, routes, or exported metadata change.
5. Inspect desktop and mobile layouts in light and dark themes.
6. Confirm there are no unexplained stubs and no category boilerplate presented as
   complete documentation.

The documentation registry tests must prove:

- every catalog entry has an authored contract;
- Tier A contracts are `complete`;
- AI contracts are not stubs;
- alternative references exist in the catalog;
- contract levels contain their required fields.
