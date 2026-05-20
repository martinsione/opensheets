# AGENTS.md

## Cursor Cloud specific instructions

### Overview

OpenSheets is a Bun-based Turborepo monorepo with three apps (web, excel, google-sheets) and a shared `packages/core`. No databases, Docker, or external services are required for local development. The web app is the primary development target.

### Common commands

See `README.md` for the full list. Key commands:

- `bun run lint` — Biome linter (warnings are expected; the repo has no lint errors, only warnings/infos)
- `bun run typecheck` — Turborepo-orchestrated `tsgo --noEmit` across all packages
- `bun --filter @repo/web dev` — Start the Next.js web app on port 3000

### Non-obvious notes

- **Bun v1.3.5** is required (`packageManager` field in root `package.json`). Install via `curl -fsSL https://bun.sh/install | bash -s "bun-v1.3.5"` and ensure `~/.bun/bin` is on PATH.
- **No `.env` files** are needed for local dev. The Anthropic API key is entered by users at runtime via the Settings modal in the web UI. You do not need an API key to test the spreadsheet UI.
- The **`/workbook`** route shows a Settings dialog on first load requesting an API key. You can dismiss or enter a dummy key to access the spreadsheet.
- **`tsgo`** (the Go-based TypeScript compiler) is used for typechecking, not `tsc`. It's installed as `@typescript/native-preview` in each package's devDependencies.
- The pre-commit hook (`.githooks/pre-commit`) runs `bun run typecheck` and `bun run lint:fix --staged`. The hooks path is configured via the `prepare` script in root `package.json`.
- **Excel and Google Sheets apps** require their host environments (Excel Desktop with sideloading, or Google Apps Script with `clasp` login). These cannot be tested in a headless cloud environment.
