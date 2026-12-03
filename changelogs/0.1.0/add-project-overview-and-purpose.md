# Add project overview and purpose

## Currently

- `README.md` opens with only a one-line description ("Monorepo Next.js + NestJS (pnpm workspaces + Turborepo), TypeScript") and then goes straight into structure, database and commands.
- There is no description of what Lime is, what problem it solves, who it is for, or its main features. `CLAUDE.md` and `AGENTS.md` describe only the tech stack and rules.
- `docs/` is empty (only `.gitkeep`), so there is no other place that explains the product.
- New contributors (and AI agents) can learn how to run the project, but not why it exists or what it is supposed to do, which makes it harder to judge new modules and tickets.

## What

- [ ] This project is a tools collection for office employees
- [ ] Tools:
  - [ ] The `todo` feature, base on `todoist` with some feature

## Acceptance Criteria

- [x] Implement structure, sidebar, .... for project
- [x] Add information for `README.md`

## Solutions

- [x] Hand-written components (no shadcn): `shared/components/{typography,app-sidebar,sidebar-link,page-header}.tsx`, `shared/lib/cn.ts`
- [x] Routes in the `app/(main)` group share the sidebar layout: `/` (overview of tools), `/todo` (placeholder from `modules/todo`)
- [x] `README.md`: project purpose, tools table, web folder structure
