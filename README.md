# chokrohub

pnpm + Turborepo monorepo for the Chokrohub apps.

## Layout

- `apps/chokrohub-desk` — React / TanStack Start app (`chokrohub-desk`)
- `apps/api` — Laravel API (`@chokrohub/api`; Composer deps stay in this app)
- `apps/api-kit` — upstream Laravel starter kit reference; excluded from the pnpm workspace
- `packages/*` — shared JS/TS packages (add as needed)

## Getting started

```bash
pnpm install
pnpm dev          # all app dev servers in parallel
pnpm build        # topological build of all workspace packages
pnpm check        # lint/format checks (currently in chokrohub-desk)
pnpm turbo:build  # Turborepo task graph + caching
```

For local development, run the API and desk in separate terminals:

```bash
pnpm api:dev    # composer run dev in apps/api (PHP server :8000, queue, logs, Vite)
pnpm desk:dev   # Vite dev server for chokrohub-desk on :3000
```

Other shortcuts: `pnpm --filter chokrohub-desk dev`, `pnpm api:build`, `pnpm api:test`. Note that `pnpm dev` only starts the JS dev servers — use `pnpm api:dev` for the PHP server.

## Notes

- PHP dependencies are managed per Laravel app with Composer (`composer --working-dir=apps/api ...`); Turborepo only orchestrates the JS/TS tasks.
- `pnpm-lock.yaml` is the single JS lockfile; per-app `package-lock.json` files were removed.
- Run `pnpm approve` to review skills/permissions requested by installed packages.
