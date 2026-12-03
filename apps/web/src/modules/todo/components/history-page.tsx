"use client";

import { PageHeader } from "@/shared/components/page-header";
import { Typography } from "@/shared/components/typography";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useNow } from "../hooks/use-now";
import { useTasks } from "../hooks/use-tasks";
import { addWeeks, formatWeek, startOfWeek } from "../lib/date-range";
import { NO_HIGHLIGHTS } from "../lib/find-task-highlights";
import { TaskBoard } from "./task-board";

export function TodoListPage() {
  const currentWeek = startOfWeek(useNow());
  const [weekStart, setWeekStart] = useState(currentWeek);
  const isCurrentWeek = weekStart.getTime() === currentWeek.getTime();
  const { tasks, isLoading, hasError, setCompleted, removeTask } = useTasks({
    from: weekStart.toISOString(),
    to: addWeeks(weekStart, 1).toISOString(),
  });

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader
        title="List"
        description="Tasks starting, created or completed in a week."
      />
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setWeekStart((week) => addWeeks(week, -1))}
          aria-label="Previous week"
          className="grid size-8 place-content-center rounded-md border border-border text-neutral-600 transition-colors hover:bg-neutral-100"
        >
          <ChevronLeft className="size-4" />
        </button>
        <Typography
          as="span"
          className="min-w-44 text-center font-medium tabular-nums"
        >
          {formatWeek(weekStart)}
        </Typography>
        <button
          type="button"
          onClick={() => setWeekStart((week) => addWeeks(week, 1))}
          aria-label="Next week"
          className="grid size-8 place-content-center rounded-md border border-border text-neutral-600 transition-colors hover:bg-neutral-100"
        >
          <ChevronRight className="size-4" />
        </button>
        {!isCurrentWeek && (
          <button
            type="button"
            onClick={() => setWeekStart(currentWeek)}
            className="rounded-md px-3 py-1.5 text-primary transition-colors hover:bg-primary-soft"
          >
            <Typography as="span" className="font-medium">
              This week
            </Typography>
          </button>
        )}
      </div>
      <TaskBoard
        tasks={tasks}
        isLoading={isLoading}
        hasError={hasError}
        emptyText="No tasks this week."
        highlights={NO_HIGHLIGHTS}
        onToggle={setCompleted}
        onRemove={removeTask}
      />
    </div>
  );
}
