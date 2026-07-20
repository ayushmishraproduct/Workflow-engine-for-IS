/*
  Warnings:

  - You are about to drop the `workflow_retry_steps` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the column `delay_minutes` on the `workflow_rules` table. All the data in the column will be lost.
  - You are about to drop the column `filter_application_statuses` on the `workflow_rules` table. All the data in the column will be lost.
  - You are about to drop the column `filter_education_type_id` on the `workflow_rules` table. All the data in the column will be lost.
  - You are about to drop the column `filter_group_id` on the `workflow_rules` table. All the data in the column will be lost.
  - You are about to drop the column `filter_institute_id` on the `workflow_rules` table. All the data in the column will be lost.
  - You are about to drop the column `filter_lead_types` on the `workflow_rules` table. All the data in the column will be lost.
  - You are about to drop the column `filter_location_id` on the `workflow_rules` table. All the data in the column will be lost.
  - You are about to drop the column `is_loop_enabled` on the `workflow_rules` table. All the data in the column will be lost.
  - You are about to drop the column `target_stage_id` on the `workflow_rules` table. All the data in the column will be lost.
  - You are about to drop the column `timing` on the `workflow_rules` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "workflow_retry_steps_workflow_id_attempt_number_key";

-- DropIndex
DROP INDEX "workflow_retry_steps_prompt_block_id_idx";

-- DropIndex
DROP INDEX "workflow_retry_steps_workflow_id_idx";

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "workflow_retry_steps";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "workflow_nodes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "workflow_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "position_x" REAL NOT NULL,
    "position_y" REAL NOT NULL,
    "data" TEXT NOT NULL DEFAULT '{}',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "workflow_nodes_workflow_id_fkey" FOREIGN KEY ("workflow_id") REFERENCES "workflow_rules" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "workflow_edges" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "workflow_id" TEXT NOT NULL,
    "source_node_id" TEXT NOT NULL,
    "target_node_id" TEXT NOT NULL,
    CONSTRAINT "workflow_edges_workflow_id_fkey" FOREIGN KEY ("workflow_id") REFERENCES "workflow_rules" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "workflow_edges_source_node_id_fkey" FOREIGN KEY ("source_node_id") REFERENCES "workflow_nodes" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "workflow_edges_target_node_id_fkey" FOREIGN KEY ("target_node_id") REFERENCES "workflow_nodes" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_workflow_rules" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);
INSERT INTO "new_workflow_rules" ("created_at", "id", "is_active", "name", "updated_at") SELECT "created_at", "id", "is_active", "name", "updated_at" FROM "workflow_rules";
DROP TABLE "workflow_rules";
ALTER TABLE "new_workflow_rules" RENAME TO "workflow_rules";
CREATE UNIQUE INDEX "workflow_rules_name_key" ON "workflow_rules"("name");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "workflow_nodes_workflow_id_idx" ON "workflow_nodes"("workflow_id");

-- CreateIndex
CREATE INDEX "workflow_edges_workflow_id_idx" ON "workflow_edges"("workflow_id");

-- CreateIndex
CREATE INDEX "workflow_edges_source_node_id_idx" ON "workflow_edges"("source_node_id");

-- CreateIndex
CREATE INDEX "workflow_edges_target_node_id_idx" ON "workflow_edges"("target_node_id");

-- CreateIndex
CREATE UNIQUE INDEX "workflow_edges_source_node_id_target_node_id_key" ON "workflow_edges"("source_node_id", "target_node_id");
