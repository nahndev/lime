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

- [ ] Because the
- [ ]
- [ ]

## Solutions

- [ ]
- [ ]
- [ ]
