# Monoform UI Starters

These starters are minimal Vite + React applications built only with Monoform UI
components and tokens.

- `saas-dashboard`: application shell, metrics, recent runs and activity.
- `ai-workspace`: conversation workspace with AgentInput, model and context panels.
- `settings-admin`: React Hook Form + Zod validation with Monoform fields.

Each starter reads Monoform source directly in the workspace, so run `pnpm install`
from the repository root and then:

```bash
pnpm --filter @monoform-ui/starter-saas-dashboard dev
pnpm --filter @monoform-ui/starter-ai-workspace dev
pnpm --filter @monoform-ui/starter-settings-admin dev
```

The starter pages intentionally avoid a second CSS system. Add product-specific
layout only when the existing Monoform composition primitives are insufficient.
