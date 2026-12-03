# Replace deadline by start

## Currently

- A task has one optional time field, `deadline` (`tasks.deadline`, `Timestamptz`, indexed). It means "must be done by", but in practice the time typed in the quick add (e.g. `Meeting 9:30 tomorrow`) is when the task **starts**, not when it is due.
- Api (`apps/api/src/modules/todo`):
  - `Task.deadline` in `prisma/schema.prisma` (migration `20261203000000_add_tasks`), `@@index([deadline])`.
  - `CreateTaskDto.deadline`, `TaskResponseDto.deadline`, `TodoService.create` maps `dto.deadline`.
  - `TodoRepository.findAll`: the `[from, to)` range filter matches on `deadline`, `createdAt` or `completedAt`; sort is `deadline` asc (no deadline last), then `createdAt` asc.
  - Swagger texts (`todo.controller.ts`, `dto/list-tasks-query.dto.ts`) talk about "deadline"; `todo.service.spec.ts` uses `deadline`.
- Web (`apps/web/src/modules/todo`):
  - `todo.types.ts`: `Task.deadline`, `CreateTaskInput.deadline`.
  - `lib/parse-task-title.ts`: `ParsedTaskTitle.deadline` is built from the date / time / `today|tomorrow|yesterday|now` tokens in the title.
  - `lib/format-deadline.ts`: `formatDeadline` (`Today 09:30`, `Tomorrow …`, `dd/MM[/yyyy] HH:mm`) and `isOverdue` (`deadline < now`).
  - `components/task-item.tsx`: shows the formatted deadline (or `—`) and marks the task late (overdue) when not completed and past it.
  - `components/task-quick-add.tsx`: preview line `Deadline: <date> · Title: <title>`.
  - `lib/find-next-task-ids.ts`: "next" tasks = incomplete tasks with the soonest `deadline` >= now (progress icon).
  - `hooks/use-tasks.ts`: sends `deadline?.toISOString()` on create.
- The "overdue / late" meaning only fits a deadline; for a start time, a past value means the task has already started, not that it is late.
- Related ticket: `filter-task-list-by-created-date-and-deadline.md` (range rule and the `deadline` index are defined there).

## Acceptance Criteria

- [x] Change the `deadline` into `startAt` column
- [x] Tasks is `pending` is when start < now and not complete
- [x] If task with `startAt` < now and previous task not complete -> highlight it
- [x] Default loading is load `all` open tasks + start in today

## Solutions

- [x] DB: column `deadline` renamed to `start_at` (Prisma `startAt`), index `tasks_deadline_idx` → `tasks_start_at_idx`; data kept (migration `20261203200000_rename_task_deadline_to_start_at`).
- [x] Api: `CreateTaskDto.startAt`, `TaskResponseDto.startAt`; range filter (`startAt`, `createdAt`, `completedAt` in `[from, to)` + every open task) and sort (`startAt` asc, none last, then `createdAt`) unchanged otherwise; Swagger texts updated.
- [x] Pending (agreed: status only, no UI): `lib/is-pending.ts` → `startAt < now` and not completed. The red "overdue" time style is removed.
- [x] Highlight (agreed): `lib/find-task-highlights.ts` (was `find-next-task-ids`) → `currentIds` = open task(s) with the earliest start (running: blue row + spinner; the soonest upcoming one when none has started), `delayedIds` = other pending tasks, started while an earlier one is still open (red text only: `text-destructive`). History passes `NO_HIGHLIGHTS`.
- [x] Todo page loads `[startOfToday, startOfTomorrow)`: every open task + tasks starting, created or completed today (completed tasks starting later no longer show).
- [x] Web: `Task.startAt`, `ParsedTaskTitle.startAt`, `formatStartAt` (`lib/format-start-at.ts`), quick add preview `Start: … · Title: …`, History description "Tasks starting, created or completed in a week."
