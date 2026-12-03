# Improve UI for system

## Currently

- The web app is styled with raw Tailwind 4 utility classes only: `apps/web/src/app/globals.css` is just `@import 'tailwindcss';`, with no theme tokens, dark mode or `@lime/tailwind-config` / `@lime/ui` package (`packages/` holds only `constants`, `eslint-config`, `tsconfig`).
- `RULE.md` requires `shadcn/ui` (added with `pnpm dlx shadcn@latest add`), but shadcn is not set up (`apps/web/components.json` does not exist) and no shadcn component is used.
- Colors are hard-coded neutral grays (`neutral-50/200/300/900`) with a few accents (`red-600` for overdue, `amber-100` for time tokens), repeated in each component.
- Shared layout (`apps/web/src/shared/components`): `AppSidebar` (fixed `w-60`, logo `Lime`, `Overview` + `Tools` > `Todo`), `SidebarLink`, `PageHeader`, `Typography`. The `(main)` layout is `sidebar | main (p-8)`; the sidebar is always shown, with no mobile/collapsed state.
- Overview page (`/`): a header and a single bordered link card to Todo.
- Todo page (`/todo`):
  - Quick add: Lexical title editor + a plain `Add task` button, with a muted "Deadline · Title" preview line below.
  - Task rows: a native `<input type="checkbox">`, deadline, title and a `×` text button shown only on hover.
  - Errors are a red text line ("Could not reach the server. Please try again."); the empty state is plain text "No tasks yet."; there is no loading state, toast or confirmation.
- The UI looks like an unstyled prototype: there is no consistent spacing/typography scale, no icons, no focus/hover design beyond defaults, and content stretches to the full width of the main area on wide screens.

## Acceptance Criteria

- [x] Remove `Overview` page
- [x] Rename to Tools to `Capitialize`
- [x] The page `/todo` center content and limit width
- [x] Spit `checkbox` into shared ui
- [x] Replace `checkbox` with `progressing icon when it is next tasks
- [x] Highlight next tasks
- [x] Using blue theme for primary color

## Solutions

- [x] Overview: `(main)/page.tsx` removed; `/` redirects to `/todo` (`redirects()` in `next.config.ts`, not permanent); the sidebar keeps only the `Tools` group.
- [x] Sidebar `Tools` label shown as written (`normal-case` over the uppercase `label` variant); `cn()` now uses `clsx` + `tailwind-merge` so such overrides win.
- [x] `/todo` content is centered with `mx-auto w-full max-w-3xl`.
- [x] shadcn set up in web (`apps/web/components.json`, `ui` alias `@/shared/components/ui`); `Checkbox` (Radix + lucide) in `shared/components/ui/checkbox.tsx`. The shadcn registry was unreachable, so the component was written from the shadcn source; rerun `pnpm dlx shadcn@latest add checkbox --overwrite` to sync.
- [x] Next tasks (`lib/find-next-task-ids.ts`): incomplete tasks with the soonest deadline that is not overdue; tasks sharing that deadline are all next. They show a spinning `LoaderCircle` (completes the task on click) instead of the checkbox, on a `bg-primary-soft` row with a bold deadline/title.
- [x] Blue primary: tokens in `globals.css` (`primary`, `primary-hover`, `primary-foreground`, `primary-soft`, `primary-soft-foreground`, `border`, `input`, `ring`, `destructive`) mapped through `@theme inline`; used by `Add task`, the editor focus border, the checkbox and the active sidebar link. No dark mode yet.
