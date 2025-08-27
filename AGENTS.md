# Repository Guidelines

## Project Structure & Modules

- `src/`: TypeScript source (entry: `src/index.ts`). Key areas: `commands/`, `router/`, `services/`, `db/`, `i18n/`, `repositories/`.
- `locales/`: i18n files per language, e.g. `locales/en/common.json`.
- `storage/`: runtime data (LocalAuth session, SQLite DB). Do not commit.
- `dist/`: compiled JS output.

## Build, Test, and Dev

- `npm run dev`: Start in watch mode (nodemon + ts-node). Prints QR for auth.
- `npm run build`: TypeScript compile to `dist/` (cleans then builds).
- `npm start`: Run compiled app from `dist/index.js`.
- `npm run typecheck`: Strict TypeScript checks without emitting.

Example first run: `cp .env.example .env && npm i && npm run dev`.

## Coding Style & Naming

- TypeScript strict, 2-space indent, semicolons, single quotes.
- Files: descriptive names; prefer existing patterns like `messageRouter.ts`, `userRepo.ts`.
- Exports: default only for entry points; otherwise named exports.
- Functions/vars: camelCase; Classes: PascalCase; Enums/Types: PascalCase.
- Keep modules small and cohesive (commands in `src/commands`, services in `src/services`).

## Testing Guidelines

- No unit tests are configured yet. When adding tests, use Jest + ts-jest.
- Name tests `*.spec.ts` adjacent to sources or under `tests/`.
- Minimum: ensure `npm run typecheck` passes and app runs locally (`npm run dev`).

## Commit & PR Guidelines

- Commits: prefer Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`). Example: `feat(commands): add /echo with i18n`.
- PRs must include: summary, motivation/linked issue, screenshots or logs (if relevant), and a short test plan.
- Before opening a PR: run `npm run typecheck` and `npm run build`; verify QR auth and basic commands (`/help`, `/ping`).

## Security & Configuration

- Configure via `.env` (see `.env.example`). Common keys: `BOT_NAME`, `CMD_PREFIX`, `DEFAULT_LANG`, `WWEBJS_CLIENT_ID`, `LOG_LEVEL`, `ADMINS`, `PUPPETEER_EXECUTABLE_PATH`.
- Never commit secrets or `storage/` data (session/db). `.gitignore` already excludes auth/session; ensure `storage/bot.db` stays untracked.
- For smaller Docker/CI downloads, point `PUPPETEER_EXECUTABLE_PATH` to an existing Chrome/Chromium.

## Extending (Commands & i18n)

- New command: add `src/commands/<name>.ts` exporting a `CommandDef`, then register it in `src/commands/index.ts`.
- Add strings in `locales/en/common.json` and `locales/ar/common.json`.
- Keep user-visible text in i18n files; avoid hardcoded strings.
