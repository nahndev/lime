# Use TanStack Query with axios

## Currently

- Axios is already the HTTP client: `apps/web/src/shared/lib/http.ts` exports one instance (`baseURL: '/rest/core'`, proxied to the api by the `next.config.ts` rewrite), with no interceptors (no shared error mapping, no `ErrorCode` handling from the api's `{ code }` body).
- `@tanstack/react-query` is not installed; there is no `QueryClient` or provider in `app/layout.tsx` / `app/(main)/layout.tsx`.
- Server state is fetched by hand in `modules/todo/hooks/use-tasks.ts`: `useState` for `tasks` / `isLoading` / `hasError` and a `useEffect` that calls `taskService.list({ from, to })`.
  - Every mutation (`createTask`, `setCompleted`, `removeTask`) goes through `run()`, which awaits the call and then refetches the whole list; there are no optimistic updates.
  - `run()` swallows errors into `hasError`, so callers cannot tell a failure from a success (e.g. `TaskQuickAdd` clears the editor even when the create fails).
  - `hasError` is one boolean for both load and mutation errors and is only reset by the next successful load.
  - No caching, deduplication, retry or refetch on focus: `TodoPage` and `HistoryPage` each keep their own copy, so a change on one page is not reflected in the other until it remounts; going back to a week in History refetches it and shows `Loading…` again.
  - A slow response for an older range can overwrite a newer one when switching weeks quickly (no request cancellation or race handling).
- `taskService` (`modules/todo/services/task.service.ts`) wraps the axios calls and is the only place the API is called, as `RULE.md` requires (no API calls in components).
- `RULE.md` requires shared React state to go through `createStoreContext` (`@lime/store-context`), which does not exist in the repo; server state today lives only in the `useTasks` hook.

## Acceptance Criteria

- [x] The `web` using tanstack-query and axios

## Solutions

- [x] `@tanstack/react-query` installed; `QueryProvider` (`shared/components/query-provider.tsx`) creates one `QueryClient` per browser session (`staleTime` 30s) and wraps the app in `app/layout.tsx`.
- [x] axios stays the HTTP client: `taskService` (still the only API caller) is used as the query/mutation functions; `list` forwards the query's `AbortSignal`, so a superseded range request is cancelled.
- [x] `useTasks` keeps its public shape (`tasks`, `isLoading`, `hasError`, `createTask`, `setCompleted`, `removeTask`) on top of `useQuery` (key `['tasks', { from, to }]`, `keepPreviousData` so switching weeks keeps the old list instead of `Loading…`) and three `useMutation`s that invalidate every `['tasks']` query, so Todo and History stay in sync and revisited weeks come from cache.
- [x] `createTask` now rejects on failure: `TaskQuickAdd` keeps the typed title for a retry instead of clearing it. `hasError` covers the list query and the mutations.
- [ ] Not covered: optimistic updates, an axios interceptor mapping the api `{ code }` errors, devtools.
