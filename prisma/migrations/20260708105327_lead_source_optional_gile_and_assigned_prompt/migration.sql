-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_applications" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "student_name" TEXT NOT NULL,
    "customer_name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "group_id" TEXT,
    "institute_id" TEXT,
    "location_id" TEXT,
    "education_type_id" TEXT,
    "current_stage_id" TEXT NOT NULL,
    "leadType" TEXT NOT NULL,
    "application_status" TEXT NOT NULL,
    "pending_amount" REAL,
    "due_date" DATETIME,
    "source" TEXT NOT NULL DEFAULT 'SYSTEM',
    "assigned_prompt_block_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "applications_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "groups" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "applications_institute_id_fkey" FOREIGN KEY ("institute_id") REFERENCES "institutes" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "applications_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "applications_education_type_id_fkey" FOREIGN KEY ("education_type_id") REFERENCES "education_types" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "applications_current_stage_id_fkey" FOREIGN KEY ("current_stage_id") REFERENCES "application_stages" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "applications_assigned_prompt_block_id_fkey" FOREIGN KEY ("assigned_prompt_block_id") REFERENCES "prompt_blocks" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_applications" ("application_status", "created_at", "current_stage_id", "customer_name", "due_date", "education_type_id", "group_id", "id", "institute_id", "leadType", "location_id", "pending_amount", "phone", "student_name", "updated_at") SELECT "application_status", "created_at", "current_stage_id", "customer_name", "due_date", "education_type_id", "group_id", "id", "institute_id", "leadType", "location_id", "pending_amount", "phone", "student_name", "updated_at" FROM "applications";
DROP TABLE "applications";
ALTER TABLE "new_applications" RENAME TO "applications";
CREATE INDEX "applications_group_id_idx" ON "applications"("group_id");
CREATE INDEX "applications_institute_id_idx" ON "applications"("institute_id");
CREATE INDEX "applications_location_id_idx" ON "applications"("location_id");
CREATE INDEX "applications_education_type_id_idx" ON "applications"("education_type_id");
CREATE INDEX "applications_current_stage_id_idx" ON "applications"("current_stage_id");
CREATE INDEX "applications_assigned_prompt_block_id_idx" ON "applications"("assigned_prompt_block_id");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
