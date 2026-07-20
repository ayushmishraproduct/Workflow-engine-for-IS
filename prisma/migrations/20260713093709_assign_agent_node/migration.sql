-- Prisma stores WorkflowNodeType as plain TEXT on SQLite, so adding
-- ACTION_ASSIGN_AGENT requires no schema DDL. This migration records the
-- enum expansion for deploy history / Prisma migrate tracking.
SELECT 1;
