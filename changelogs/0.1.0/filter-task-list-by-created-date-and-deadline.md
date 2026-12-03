# Filter task list by created date and deadline

## Currently

- `GET /rest/tasks` (`TodoController.findAll` → `TodoService.findAll` → `TodoRepository.findAll`) takes no query parameters and returns **every** task in one response, completed ones included.
- Sort order is fixed: `deadline` asc (no deadline last), then `createdAt` asc. There is no `where`, `take` or pagination.
- `tasks` has an index on `deadline` only; `created_at` is not indexed.
- The DTOs (`dto/create-task.dto.ts`, `dto/update-task.dto.ts`) cover only request bodies; there is no query DTO for the list endpoint.
- Web: `taskService.list()` calls `GET /tasks` without params; `useTasks` loads the full list and refetches it after every create/update/delete. `TodoPage` then splits it client-side into `To do` / `Completed`, and `findNextTaskIds` runs over the whole list.
- As tasks accumulate, the list (and every refetch after a change) grows without bound, and there is no way to view only a period (e.g. tasks created this week, or tasks due today / in a date range).

## Acceptance Criteria

- [x] Load list of todo should match with rules
  - [x] default: Load all deadline > today + created or completed today (today is same day, without time)
- [x] Add new menu `history` and new `history` page, allow load all tasks in `week`, default is now week, allow switch to previous or next week

## Solutions

- [x] Rule (agreed): a task is in a range `[from, to)` when its `deadline`, `createdAt` or `completedAt` falls in it. Todo = range from the start of today (no end), deadline today included, plus every incomplete task (overdue or without deadline) so nothing open is hidden. History = Monday–Sunday week, also with every incomplete task.
- [x] Api: `GET /rest/tasks?from=&to=` (`dto/list-tasks-query.dto.ts`, ISO dates, `to` exclusive). Incomplete tasks are always included (in Todo and in every History week). Without `from`/`to` every task is returned as before. `from >= to` → `400 VALIDATION_FAILED` (`InvalidDateRangeException`). The `OR` filter is built in `TodoRepository.findAll`; documented in Swagger (`/docs`).
- [x] DB: indexes on `created_at` and `completed_at` (migration `20261203100000_add_task_date_indexes`).
- [x] Day/week boundaries are computed in the browser (local time) and sent as ISO instants, since the api does not know the user's timezone (`lib/date-range.ts`: `startOfDay`, `startOfWeek` (Monday), `addWeeks`, `formatWeek`).
- [x] Web: `taskService.list(query)`, `useTasks(query)` refetches when the range changes. `TaskBoard` (loading / error / empty / `To do` + `Completed`) is shared by `TodoPage` and the new `HistoryPage` (`/history`, sidebar `History`): previous / next week buttons, the week label (`30/11 – 06/12/2026`) and `This week` when away from the current week. No next-task highlight in History.
