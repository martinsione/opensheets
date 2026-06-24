# AGENTS.md

## Cursor Cloud specific instructions

OpenSheets is a Bun + Turborepo monorepo. There is **no backend server, database, or auth** — all AI calls run client-side using an Anthropic API key the user enters in the app UI (stored in browser `localStorage`, not an env var).

### Services / surfaces

- `@repo/web` (`apps/web`) — Next.js 16 site + in-browser SpreadJS workbook with AI chat panel. This is the only surface that runs end-to-end in the cloud VM.
- `@repo/excel` (`apps/excel`) — Office task-pane add-in. Requires desktop Microsoft Excel + dev TLS certs to actually test; not runnable headless here.
- `@repo/google-sheets` (`apps/google-sheets`) — Apps Script add-on deployed via `clasp`. Requires Google login + an Apps Script project; not runnable headless here.
- `@repo/core` (`packages/core`) — shared AI agent/tools/UI library, consumed via `workspace:*`. No standalone runtime.

### Commands (see root + per-app `package.json`)

- Lint: `bun run lint` (Biome). Currently emits warnings only (exit 0).
- Typecheck: `bun run typecheck` (Turbo → `tsgo`, the TS native preview compiler).
- Run web dev server: `bun --filter @repo/web dev` → http://localhost:3000 (workbook at `/workbook`).
- Build web: `bun --filter @repo/web build`.
- No automated tests and no CI workflows exist in this repo.

### Non-obvious gotchas

- The root `README.md` Development section is **outdated** (references `@repo/addins` and scripts like `excel:dev`/`sheets:login` that don't exist). Trust the per-app `package.json` scripts instead.
- The `/workbook` page opens a **Settings modal automatically whenever no Anthropic API key is set** (`open={settingsOpen || !anthropicApiKey}` in `packages/core/src/components/chat.tsx`). The modal cannot be dismissed via X/Escape/backdrop — you must enter any non-empty key and click Save. The spreadsheet grid renders behind it and is fully usable for non-AI editing once dismissed.
- The SpreadJS grid shows a **"Powered by MESCIUS SpreadJS … EVALUATION version"** watermark unless `NEXT_PUBLIC_SPREADJS_LICENSE_KEY` / `NEXT_PUBLIC_SPREADJS_DESIGNER_LICENSE_KEY` are set. This is expected in dev and does not block editing.
- A valid Anthropic API key is required only to exercise the AI chat; spreadsheet cell editing works without it.
- `bun install` runs a `prepare` script that points git hooks at `.githooks` (pre-commit runs `bun run typecheck` + Biome).
