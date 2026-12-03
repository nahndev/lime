-- RenameColumn
ALTER TABLE "tasks" RENAME COLUMN "deadline" TO "start_at";

-- RenameIndex
ALTER INDEX "tasks_deadline_idx" RENAME TO "tasks_start_at_idx";
