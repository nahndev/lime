# Lime

A collection of everyday tools for office employees, gathered in one web app so daily work (tasks, notes, routines...) lives in one place instead of many separate apps.

## Tools

| Tool | Status  | Description                                                                 |
| ---- | ------- | --------------------------------------------------------------------------- |
| Todo | Available | Quick task capture inspired by Todoist: time in the title (`22/11`, `12:20`, `3pm`, `tomorrow`, `now`...) becomes the deadline |

Each tool is a business module (`apps/api/src/modules/<tool>` + `apps/web/src/modules/<tool>`) with its own entry in the app sidebar. Add a new one with `/module`.

## Tech stack

Monorepo Next.js + NestJS (pnpm workspaces + Turborepo), TypeScript.

## Structure

```
.
├── apps/
│   ├── web/                 # Next.js (App Router) + Tailwind 4, http://localhost:3000
│   │   └── src/
│   │       ├── app/(main)/      # routes rendered inside the sidebar layout
│   │       ├── modules/<tool>/  # one folder per tool, exposed through index.ts
│   │       └── shared/          # app-sidebar, typography, page-header, lib/cn
│   ├── api/                 # NestJS, http://localhost:3001/rest
│   │   └── src/modules/     # <module>/<module>.{module,controller,service,repository}.ts
│   └── realtime/            # Colyseus (multiplayer rooms, server-side Rapier physics), http://localhost:2567
│       └── src/modules/     # <module>/<module>.{room,state,schemas}.ts
├── packages/
│   ├── constants/           # @lime/constants: shared constants, error codes
│   ├── eslint-config/       # @lime/eslint-config
│   └── tsconfig/            # @lime/tsconfig: base, library, nestjs, nextjs, react-library
├── changelogs/              # tickets: <version>/<name>.md
└── docs/
```

## Database

PostgreSQL + Prisma 7 (`apps/api`, driver adapter `@prisma/adapter-pg`).

- Schema: `apps/api/prisma/schema.prisma`, migrations: `apps/api/prisma/migrations/`, config: `apps/api/prisma.config.ts`.
- Client is generated to `apps/api/src/generated/prisma` (git-ignored; runs on `pnpm install`, `build`, `typecheck`).
- Inject `PrismaService` (global `PrismaModule`) in repositories only.
- Tables/columns are `snake_case`: map models with `@@map` / `@map`.

```bash
pnpm db:apply --name <n>                      # after editing schema.prisma: generate + migrate

docker compose up -d                          # Postgres on localhost:5432 (lime/lime)
pnpm --filter @lime/api db:migrate --name <n>  # create + apply a migration (dev)
pnpm --filter @lime/api db:deploy              # apply migrations (prod)
pnpm --filter @lime/api db:generate            # regenerate client
pnpm --filter @lime/api db:studio
```

## Running the project

Requires Node >= 22 (`.nvmrc`) and pnpm 10.

```bash
pnpm install
pnpm dev        # web (http://localhost:3000) + api (http://localhost:3001/rest) + realtime (http://localhost:2567)
pnpm build
pnpm lint
pnpm typecheck
pnpm test
```

- The api listens on `PORT` (default `3001`) with the `/rest` prefix, e.g. `GET /rest/health`.
- The web app reaches the api through the `/rest/core/:path*` rewrite in `apps/web/next.config.ts` (`API_URL`).
- The realtime server listens on `PORT` (default `2567`); the web app connects to it with `@colyseus/sdk` (`NEXT_PUBLIC_REALTIME_URL`).
- The office is simulated by the realtime server (Rapier): the web app only sends input and draws the state. Its colliders come from the web app's models: after changing a model in `apps/web/public/models`, run `pnpm --filter @lime/web physics:export` (writes `apps/realtime/src/modules/office/office-physics.data.json`).
- Env: copy `apps/api/.env.example` → `apps/api/.env`, `apps/realtime/.env.example` → `apps/realtime/.env`, `apps/web/.env.example` → `apps/web/.env.local`.

## Shared packages

- `@lime/constants`: constants, error codes (`ErrorCode`), realtime room / message names and furniture models shared by web and realtime (`OfficeMessage`, `OfficeFurnitureModel`)
- `@lime/eslint-config`, `@lime/tsconfig`: lint / tsconfig presets
