/*
  Warnings:

  - You are about to drop the column `filter_application_status` on the `workflow_rules` table. All the data in the column will be lost.
  - You are about to drop the column `filter_lead_type` on the `workflow_rules` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_workflow_rules" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "target_stage_id" TEXT NOT NULL,
    "timing" TEXT NOT NULL,
    "delay_minutes" INTEGER NOT NULL DEFAULT 0,
    "is_loop_enabled" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "filter_group_id" TEXT,
    "filter_institute_id" TEXT,
    "filter_location_id" TEXT,
    "filter_education_type_id" TEXT,
    "filter_lead_types" TEXT,
    "filter_application_statuses" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "workflow_rules_target_stage_id_fkey" FOREIGN KEY ("target_stage_id") REFERENCES "application_stages" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "workflow_rules_filter_group_id_fkey" FOREIGN KEY ("filter_group_id") REFERENCES "groups" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "workflow_rules_filter_institute_id_fkey" FOREIGN KEY ("filter_institute_id") REFERENCES "institutes" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "workflow_rules_filter_location_id_fkey" FOREIGN KEY ("filter_location_id") REFERENCES "locations" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "workflow_rules_filter_education_type_id_fkey" FOREIGN KEY ("filter_education_type_id") REFERENCES "education_types" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_workflow_rules" ("created_at", "delay_minutes", "filter_education_type_id", "filter_group_id", "filter_institute_id", "filter_location_id", "id", "is_active", "is_loop_enabled", "name", "target_stage_id", "timing", "updated_at") SELECT "created_at", "delay_minutes", "filter_education_type_id", "filter_group_id", "filter_institute_id", "filter_location_id", "id", "is_active", "is_loop_enabled", "name", "target_stage_id", "timing", "updated_at" FROM "workflow_rules";
DROP TABLE "workflow_rules";
ALTER TABLE "new_workflow_rules" RENAME TO "workflow_rules";
CREATE UNIQUE INDEX "workflow_rules_name_key" ON "workflow_rules"("name");
CREATE INDEX "workflow_rules_target_stage_id_idx" ON "workflow_rules"("target_stage_id");
CREATE INDEX "workflow_rules_filter_group_id_idx" ON "workflow_rules"("filter_group_id");
CREATE INDEX "workflow_rules_filter_institute_id_idx" ON "workflow_rules"("filter_institute_id");
CREATE INDEX "workflow_rules_filter_location_id_idx" ON "workflow_rules"("filter_location_id");
CREATE INDEX "workflow_rules_filter_education_type_id_idx" ON "workflow_rules"("filter_education_type_id");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
