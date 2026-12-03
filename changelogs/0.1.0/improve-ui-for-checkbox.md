# Improve UI for checkbox

## Currently

- The checkbox is the stock shadcn/ui component (`apps/web/src/shared/components/ui/checkbox.tsx`, Radix `Checkbox`): a `size-4` (16px) square with `rounded-[4px]`, a light `border-input` (`oklch(0.87 0 0)`) and `shadow-xs`. When checked it fills with `bg-primary` and shows a `CheckIcon` (`size-3.5`).
- It has no hover state and no transition when it is checked or unchecked (`transition-shadow` only; the indicator uses `transition-none`), so the tick just appears or disappears.
- It has only one consumer: `TaskItem` (`modules/todo/components/task-item.tsx`), where it completes or reopens a task:
  - Open tasks (not running): an empty grey square in the first grid column (`1.25rem`).
  - Running task: the checkbox is swapped for a `LoaderCircle` spinner button (round, `text-primary`) that completes the task on click. The two controls have different shapes (square vs round) and do not line up visually.
  - Delayed tasks (red text) keep the neutral grey checkbox.
  - Completed tasks: a blue filled square, while the time and title are struck through and greyed out.
- The click target is only the 16px box: clicking the time or title does nothing, which is small on touch screens.
- Completing a task is instant: no feedback on the box before the task moves from `To do` to `Completed` after the refetch.

## Acceptance Criteria

- [x] Checkbox should change cursor when hover
- [x] Add animation when click
- [x] With pending task, when hover display checkbox instead spinner

## Solutions

- [x] `ui/checkbox.tsx`: `cursor-pointer`, `hover:border-primary`, press feedback `active:scale-90` (transition on colors, shadow and transform).
- [x] Check animation: `animate-check-pop` (scale 0.4 → 1.2 → 1, 200ms) defined in `app/globals.css` (`@theme` + `@keyframes`, no new dependency), applied to the indicator under `motion-safe:`. It plays whenever the tick appears (also for completed tasks on first render).
- [x] Running task (`task-item.tsx`): the separate spinner button is removed; the same `Checkbox` is always rendered, hidden (`opacity-0`) under a `LoaderCircle` overlay (`pointer-events-none`). On hover or keyboard focus (`group/check`) the spinner fades out and the checkbox shows, so the control has one shape, one click target and one accessible label.
