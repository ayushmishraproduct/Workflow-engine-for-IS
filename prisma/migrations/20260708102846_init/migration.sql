-- CreateTable
CREATE TABLE "groups" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "institutes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "group_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "institutes_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "groups" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "locations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "institute_id" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "locations_institute_id_fkey" FOREIGN KEY ("institute_id") REFERENCES "institutes" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "education_types" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "application_stages" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "group_id" TEXT,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "application_stages_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "groups" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "applications" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "student_name" TEXT NOT NULL,
    "customer_name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "group_id" TEXT NOT NULL,
    "institute_id" TEXT NOT NULL,
    "location_id" TEXT NOT NULL,
    "education_type_id" TEXT NOT NULL,
    "current_stage_id" TEXT NOT NULL,
    "leadType" TEXT NOT NULL,
    "application_status" TEXT NOT NULL,
    "pending_amount" REAL,
    "due_date" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "applications_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "groups" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "applications_institute_id_fkey" FOREIGN KEY ("institute_id") REFERENCES "institutes" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "applications_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "locations" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "applications_education_type_id_fkey" FOREIGN KEY ("education_type_id") REFERENCES "education_types" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "applications_current_stage_id_fkey" FOREIGN KEY ("current_stage_id") REFERENCES "application_stages" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "prompt_blocks" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "text_content" TEXT NOT NULL,
    "variables_list" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "workflow_rules" (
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
    "filter_lead_type" TEXT,
    "filter_application_status" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "workflow_rules_target_stage_id_fkey" FOREIGN KEY ("target_stage_id") REFERENCES "application_stages" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "workflow_rules_filter_group_id_fkey" FOREIGN KEY ("filter_group_id") REFERENCES "groups" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "workflow_rules_filter_institute_id_fkey" FOREIGN KEY ("filter_institute_id") REFERENCES "institutes" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "workflow_rules_filter_location_id_fkey" FOREIGN KEY ("filter_location_id") REFERENCES "locations" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "workflow_rules_filter_education_type_id_fkey" FOREIGN KEY ("filter_education_type_id") REFERENCES "education_types" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "workflow_retry_steps" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "workflow_id" TEXT NOT NULL,
    "attempt_number" INTEGER NOT NULL,
    "delay_minutes" INTEGER NOT NULL,
    "prompt_block_id" TEXT NOT NULL,
    CONSTRAINT "workflow_retry_steps_workflow_id_fkey" FOREIGN KEY ("workflow_id") REFERENCES "workflow_rules" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "workflow_retry_steps_prompt_block_id_fkey" FOREIGN KEY ("prompt_block_id") REFERENCES "prompt_blocks" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "bot_call_logs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "application_id" TEXT NOT NULL,
    "workflow_id" TEXT,
    "prompt_block_id" TEXT,
    "attempt_number" INTEGER NOT NULL DEFAULT 1,
    "status" TEXT NOT NULL DEFAULT 'QUEUED',
    "scheduled_at" DATETIME,
    "initiated_at" DATETIME,
    "ended_at" DATETIME,
    "duration_seconds" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "bot_call_logs_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "applications" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "bot_call_logs_workflow_id_fkey" FOREIGN KEY ("workflow_id") REFERENCES "workflow_rules" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "bot_call_logs_prompt_block_id_fkey" FOREIGN KEY ("prompt_block_id") REFERENCES "prompt_blocks" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "bot_call_payload_data" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "call_id" TEXT NOT NULL,
    "customer_intent" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "callback_timestamp" DATETIME,
    "raw_transcript" TEXT NOT NULL,
    "variables_captured" TEXT NOT NULL,
    "ai_confidence_score" REAL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "bot_call_payload_data_call_id_fkey" FOREIGN KEY ("call_id") REFERENCES "bot_call_logs" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "groups_name_key" ON "groups"("name");

-- CreateIndex
CREATE UNIQUE INDEX "groups_code_key" ON "groups"("code");

-- CreateIndex
CREATE UNIQUE INDEX "institutes_code_key" ON "institutes"("code");

-- CreateIndex
CREATE INDEX "institutes_group_id_idx" ON "institutes"("group_id");

-- CreateIndex
CREATE UNIQUE INDEX "institutes_group_id_name_key" ON "institutes"("group_id", "name");

-- CreateIndex
CREATE INDEX "locations_institute_id_idx" ON "locations"("institute_id");

-- CreateIndex
CREATE UNIQUE INDEX "locations_institute_id_state_city_key" ON "locations"("institute_id", "state", "city");

-- CreateIndex
CREATE UNIQUE INDEX "education_types_name_key" ON "education_types"("name");

-- CreateIndex
CREATE UNIQUE INDEX "education_types_code_key" ON "education_types"("code");

-- CreateIndex
CREATE UNIQUE INDEX "application_stages_code_key" ON "application_stages"("code");

-- CreateIndex
CREATE INDEX "application_stages_group_id_idx" ON "application_stages"("group_id");

-- CreateIndex
CREATE INDEX "applications_group_id_idx" ON "applications"("group_id");

-- CreateIndex
CREATE INDEX "applications_institute_id_idx" ON "applications"("institute_id");

-- CreateIndex
CREATE INDEX "applications_location_id_idx" ON "applications"("location_id");

-- CreateIndex
CREATE INDEX "applications_education_type_id_idx" ON "applications"("education_type_id");

-- CreateIndex
CREATE INDEX "applications_current_stage_id_idx" ON "applications"("current_stage_id");

-- CreateIndex
CREATE UNIQUE INDEX "prompt_blocks_name_key" ON "prompt_blocks"("name");

-- CreateIndex
CREATE UNIQUE INDEX "workflow_rules_name_key" ON "workflow_rules"("name");

-- CreateIndex
CREATE INDEX "workflow_rules_target_stage_id_idx" ON "workflow_rules"("target_stage_id");

-- CreateIndex
CREATE INDEX "workflow_rules_filter_group_id_idx" ON "workflow_rules"("filter_group_id");

-- CreateIndex
CREATE INDEX "workflow_rules_filter_institute_id_idx" ON "workflow_rules"("filter_institute_id");

-- CreateIndex
CREATE INDEX "workflow_rules_filter_location_id_idx" ON "workflow_rules"("filter_location_id");

-- CreateIndex
CREATE INDEX "workflow_rules_filter_education_type_id_idx" ON "workflow_rules"("filter_education_type_id");

-- CreateIndex
CREATE INDEX "workflow_retry_steps_workflow_id_idx" ON "workflow_retry_steps"("workflow_id");

-- CreateIndex
CREATE INDEX "workflow_retry_steps_prompt_block_id_idx" ON "workflow_retry_steps"("prompt_block_id");

-- CreateIndex
CREATE UNIQUE INDEX "workflow_retry_steps_workflow_id_attempt_number_key" ON "workflow_retry_steps"("workflow_id", "attempt_number");

-- CreateIndex
CREATE INDEX "bot_call_logs_application_id_idx" ON "bot_call_logs"("application_id");

-- CreateIndex
CREATE INDEX "bot_call_logs_workflow_id_idx" ON "bot_call_logs"("workflow_id");

-- CreateIndex
CREATE INDEX "bot_call_logs_status_idx" ON "bot_call_logs"("status");

-- CreateIndex
CREATE UNIQUE INDEX "bot_call_payload_data_call_id_key" ON "bot_call_payload_data"("call_id");
