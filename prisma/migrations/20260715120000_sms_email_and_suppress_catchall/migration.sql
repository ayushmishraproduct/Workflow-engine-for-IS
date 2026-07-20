-- Add catch-all override control on workflow rules.
-- Prisma stores WorkflowNodeType as plain TEXT on SQLite, so ACTION_SMS /
-- ACTION_EMAIL need no DDL beyond this column.

ALTER TABLE "workflow_rules" ADD COLUMN "suppress_catch_all" BOOLEAN NOT NULL DEFAULT true;
