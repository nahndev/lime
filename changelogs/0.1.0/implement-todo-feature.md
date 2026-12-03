# Implement todo feature

## Currently

- The web app has a sidebar with a `Todo` entry, but `/todo` renders only a placeholder (`TodoPage` in `apps/web/src/modules/todo`, "Coming soon").
- `README.md` lists Todo as `Planned`: a task manager inspired by Todoist (projects, tasks, due dates, priorities); the exact feature set is not defined yet.
- Backend: `apps/api/src/modules` contains only `health`; there is no `todo` module, and `schema.prisma` has no models (only the generator and datasource).
- Web has no `services/`, axios instance (`shared/lib`) or form/validation setup (zod) yet; there is no auth, so there is no notion of a task owner.
- Shared state must go through `createStoreContext` (`@lime/store-context`), which does not exist in the repo yet.

## Acceptance Criteria

- [x] Feature is simplify for `todoist` with fast create tasks
- [x] Feature include `Add task` button
- [x] Feature include list of `task`(s) sort by `datetime`
- [x] Feature include title analysis with detect `time`
  - [x] If title include date format ex: 22/11 -> deadline is 22/11
  - [x] If title include time format ex: 12:20 -> deadline is 12:20
  - [x] If title include time-related words (ex: `Tomorrow`, `Now`, `Yesterday`; `Daily` dropped) -> deadline base on this word
  - [x] Auto remove time-related word, date, time, ....
- [x] Tasks title should with design <deadline> <title> and with fix grid

## Solutions

- [x] Title with lexical with time-related auto detect: hand-written parser `apps/web/src/modules/todo/lib/parse-task-title.ts` (no library needed for this small grammar). Parsed in web only (live preview under the input), so it stays in the module instead of a new package (1 consumer).
  - Date `dd/mm`, `dd-mm`, `dd/mm/yy(yy)`; time `12:20`, `3pm`, `9:05am`; an optional connector before it (`at`, `on`, `by`) is removed too.
  - Words: `today`, `tomorrow`, `yesterday`, `now`.
  - A deadline always has a time: without an explicit time, the current time is used. Words match only as whole words; invalid dates/times are ignored; a title made only of time info is kept as-is.
- [x] Api: `Task` model (`tasks` table, migration `20261203000000_add_tasks`), `TodoModule` with `GET/POST /rest/tasks`, `PATCH/DELETE /rest/tasks/:id`; sorted by `deadline` asc (no deadline last), then `created_at`.
- [x] Title editor uses Lexical (`lexical`, `@lexical/react`): `components/task-title-editor/`. A single-line plain-text editor; `TimeTokenNode` (a `TextNode`) highlights the detected date/time/word, re-segmented after each change from `findTimeTokens` while keeping the caret offset (skipped during IME composition). `Enter` submits.
- [x] Web: `TaskQuickAdd` (title editor + `Add task`), `TaskList`/`TaskItem` in a fixed grid `[checkbox | deadline | title | delete]`, overdue deadlines in red, completed tasks in a separate section.
- [ ] Not covered: task owner (no auth yet), editing a task, projects/priorities, recurring (daily) tasks.
