# Improve display realtime with timeout/interval

## Currently

- Everything time-based on the Daily page (`modules/todo`) is computed with `new Date()` **at render time only**. Nothing re-renders when time passes, so the screen stays as it was at the last render (load, refetch, or user action):
  - `findTaskHighlights(tasks)` (`todo-page.tsx`): the running task (blue + spinner) and the delayed tasks (red text) do not change when a task's `startAt` passes. E.g. with the running task still open, a task at 13:00 does not turn red at 13:00.
  - `isPending` (start < now and not complete) is evaluated once per render, for the same reason.
  - `formatStartAt` (`Today` / `Tomorrow` / `Yesterday` + time) keeps the old relative day after midnight.
  - `TaskQuickAdd` parses `now` / `today` / a time without a date against `new Date()` while typing; that is fine since it re-renders on each keystroke.
- The Daily range is frozen on mount: `const [today] = useState(() => startOfDay(new Date()))` in `todo-page.tsx`, so a tab left open past midnight keeps loading yesterday's `[from, to)` range. Same for `currentWeek` in `history-page.tsx` (the `This week` button and the default week).
- Data refresh: TanStack Query with `staleTime: 30_000` (`shared/components/query-provider.tsx`), default `refetchOnWindowFocus`, no `refetchInterval`. The list is refetched only after a create / complete / delete, or on window focus once stale. Changes made in another tab or device show up only then.
- There is no shared "current time" (clock) hook or store in the web app; no `setInterval` / `setTimeout` is used anywhere in `modules/` or `shared/`.

## Acceptance Criteria

- [x] Currently, task only change status when reload
- [x] Using usehooks-ts with custom hook
- [x] Register startAt, next task startAt, ..... to change status when time change

## Solutions

- [x] Dependency `usehooks-ts` (web): `useTimeout` schedules one timer at a time, no polling interval.
- [x] `lib/find-next-tick.ts`: next instant the display can change = the soonest upcoming time among the given ones, else the next midnight (so a timer is never longer than a day).
- [x] `hooks/use-now.ts` (`useNow(times)`): keeps `now` in state and refreshes it 1 ms after the next tick; the delay is recomputed when the tick changes (time passed, or tasks added / completed / removed).
- [x] `hooks/use-task-highlights.ts`: `useNow` on the `startAt` of every open task → running / delayed (`findTaskHighlights`) and `isPending` update exactly when a task starts.
- [x] Daily page: `today = startOfDay(useNow())` → after midnight the `[from, to)` range (query key) changes, the list is refetched, and `Today` / `Tomorrow` labels re-render. History: `currentWeek = startOfWeek(useNow())`.
- [x] Not in scope: periodic refetch of the list (changes from another tab still show on focus / after a mutation).
