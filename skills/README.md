# Monoform Codex Skill

The repository includes the authoritative `monoform-ui-product-ui` Codex skill
under `skills/monoform-ui-product-ui`.

Install or update it in the current Codex environment:

```bash
pnpm skill:install
```

Install into a custom skill root:

```bash
node scripts/install-codex-skill.mjs --target /path/to/skills/monoform-ui-product-ui
```

Validate the repository skill:

```bash
pnpm skill:check
```

Compare it with the installed copy:

```bash
pnpm skill:check -- --installed
```

The skill makes Monoform the sole design authority, requires component contracts
before implementation, and requires `pnpm design:check`, typecheck, tests, build
and browser verification for UI work.
