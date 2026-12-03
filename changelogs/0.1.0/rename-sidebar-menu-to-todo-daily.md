# Rename sidebar menu to Todo / Daily

## Currently

- The sidebar (`apps/web/src/shared/components/app-sidebar.tsx`) has one group labelled `Tools` with two links: `Todo` (`/todo`) and `History` (`/history`).
- Both pages belong to the todo module (`modules/todo`): the `Todo` page (`TodoPage`, header `Todo`) shows the tasks of today, `History` shows a week.
- The group name `Tools` does not say what the links are about, and the `Todo` item is really the daily view of the todo feature.

## Acceptance Criteria

- [x] Sidebar group `Tools` is renamed to `Todo`
- [x] Item `Todo` is renamed to `Daily` (sidebar label and page header)
- [x] `History` is kept as is

## Solutions

- [x] `app-sidebar.tsx`: group label `Todo`, items `Daily` and `History` (list renamed `tools` → `todoLinks`).
- [x] `todo-page.tsx`: `PageHeader` title `Daily`.
- [x] Routes are unchanged (`/todo`, `/history`, `/` still redirects to `/todo`): labels only.
