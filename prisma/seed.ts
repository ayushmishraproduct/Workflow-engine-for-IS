import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import type { WorkflowNodeType } from "@prisma/client";
import { buildStandardLoanWorkflowGraph } from "../src/lib/standard-loan-workflow";

const prisma = new PrismaClient();

interface SeedNode {
  id: string;
  type: WorkflowNodeType;
  x: number;
  y: number;
  data: Record<string, unknown>;
}

interface SeedEdge {
  source: string;
  target: string;
}

/**
 * Creates a workflow as a node graph: a Filter node and a Trigger node feed
 * in parallel into an AND gate, which then drives a sequential chain of
 * Delay/Action-Call nodes (the retry loop). This mirrors the visual
 * "sequential + parallel" shape used across the canvas editor.
 */
async function createWorkflowGraphSeed(params: {
  name: string;
  isActive?: boolean;
  /** Defaults true — filtered seeds that should stack with standard set false. */
  suppressCatchAll?: boolean;
  nodes: SeedNode[];
  edges: SeedEdge[];
}) {
  const rule = await prisma.workflowRule.create({
    data: {
      name: params.name,
      isActive: params.isActive ?? true,
      suppressCatchAll: params.suppressCatchAll ?? true,
      nodes: {
        create: params.nodes.map((node) => ({
          id: node.id,
          type: node.type,
          positionX: node.x,
          positionY: node.y,
          data: JSON.stringify(node.data),
        })),
      },
    },
  });
  if (params.edges.length > 0) {
    await prisma.workflowEdge.createMany({
      data: params.edges.map((edge) => ({
        id: randomUUID(),
        workflowId: rule.id,
        sourceNodeId: edge.source,
        targetNodeId: edge.target,
      })),
    });
  }
  return rule;
}

/**
 * Deterministic local development seed for the Voice Bot Campaign
 * Orchestration System. Wipes and recreates every table so this script can
 * be re-run freely (`npm run db:seed`) without producing duplicates.
 */
async function main() {
  console.log("Clearing existing data...");
  await prisma.botCallPayloadData.deleteMany();
  await prisma.botCallLog.deleteMany();
  await prisma.workflowEdge.deleteMany();
  await prisma.workflowNode.deleteMany();
  await prisma.workflowRule.deleteMany();
  await prisma.application.deleteMany();
  await prisma.applicationStage.deleteMany();
  await prisma.educationType.deleteMany();
  await prisma.location.deleteMany();
  await prisma.institute.deleteMany();
  await prisma.group.deleteMany();
  await prisma.promptBlock.deleteMany();
  await prisma.whatsAppTemplate.deleteMany();

  // ---------------------------------------------------------------------
  // GILE Hierarchy: Groups
  // ---------------------------------------------------------------------
  console.log("Seeding groups...");
  const allen = await prisma.group.create({
    data: { name: "Allen", code: "ALLEN" },
  });
  const aakash = await prisma.group.create({
    data: { name: "Aakash", code: "AAKASH" },
  });

  // ---------------------------------------------------------------------
  // GILE Hierarchy: Institutes (nested under a Group)
  // ---------------------------------------------------------------------
  console.log("Seeding institutes...");
  const allenKota = await prisma.institute.create({
    data: { groupId: allen.id, name: "Allen Kota", code: "ALLEN_KOTA" },
  });
  const allenJaipur = await prisma.institute.create({
    data: { groupId: allen.id, name: "Allen Jaipur", code: "ALLEN_JAIPUR" },
  });
  const allenBengaluru = await prisma.institute.create({
    data: {
      groupId: allen.id,
      name: "Allen Bengaluru",
      code: "ALLEN_BENGALURU",
    },
  });
  const aakashDelhiRop = await prisma.institute.create({
    data: {
      groupId: aakash.id,
      name: "Aakash Delhi ROP",
      code: "AAKASH_DELHI_ROP",
    },
  });
  const aakashMumbai = await prisma.institute.create({
    data: { groupId: aakash.id, name: "Aakash Mumbai", code: "AAKASH_MUMBAI" },
  });
  const aakashHyderabad = await prisma.institute.create({
    data: {
      groupId: aakash.id,
      name: "Aakash Hyderabad",
      code: "AAKASH_HYDERABAD",
    },
  });

  // ---------------------------------------------------------------------
  // GILE Hierarchy: Locations (State + City, tied to an Institute branch)
  // ---------------------------------------------------------------------
  console.log("Seeding locations...");
  const locKota = await prisma.location.create({
    data: { instituteId: allenKota.id, state: "Rajasthan", city: "Kota" },
  });
  const locJaipur = await prisma.location.create({
    data: { instituteId: allenJaipur.id, state: "Rajasthan", city: "Jaipur" },
  });
  const locBengaluru = await prisma.location.create({
    data: {
      instituteId: allenBengaluru.id,
      state: "Karnataka",
      city: "Bengaluru",
    },
  });
  const locDelhi = await prisma.location.create({
    data: {
      instituteId: aakashDelhiRop.id,
      state: "Delhi",
      city: "New Delhi",
    },
  });
  const locMumbai = await prisma.location.create({
    data: {
      instituteId: aakashMumbai.id,
      state: "Maharashtra",
      city: "Mumbai",
    },
  });
  const locHyderabad = await prisma.location.create({
    data: {
      instituteId: aakashHyderabad.id,
      state: "Telangana",
      city: "Hyderabad",
    },
  });

  // ---------------------------------------------------------------------
  // GILE Hierarchy: Education Types
  // ---------------------------------------------------------------------
  console.log("Seeding education types...");
  const cbse = await prisma.educationType.create({
    data: { name: "CBSE", code: "CBSE" },
  });
  const icse = await prisma.educationType.create({
    data: { name: "ICSE", code: "ICSE" },
  });
  await prisma.educationType.create({ data: { name: "IB", code: "IB" } });
  const stateBoard = await prisma.educationType.create({
    data: { name: "State Board", code: "STATE_BOARD" },
  });
  await prisma.educationType.create({
    data: { name: "Higher Ed", code: "HIGHER_ED" },
  });

  // ---------------------------------------------------------------------
  // Application Stages (matching the PRD stage diagram, e.g. "Credit
  // Review -> Incomplete Application" and the group-specific
  // "Allen/Aakash Process -> Consent + Fee Receipt" stage).
  // ---------------------------------------------------------------------
  console.log("Seeding application stages...");
  const stageLeadCaptured = await prisma.applicationStage.create({
    data: {
      name: "Lead Captured",
      code: "LEAD_CAPTURED",
      sortOrder: 10,
      groupId: null,
    },
  });
  const stageCreditReview = await prisma.applicationStage.create({
    data: {
      name: "Credit Review",
      code: "CREDIT_REVIEW",
      sortOrder: 20,
      groupId: null,
    },
  });
  const stageLoanExecution = await prisma.applicationStage.create({
    data: {
      name: "Loan Execution",
      code: "LOAN_EXECUTION",
      sortOrder: 25,
      groupId: null,
    },
  });
  const stageDisbursalPending = await prisma.applicationStage.create({
    data: {
      name: "Disbursal Pending",
      code: "DISBURSAL_PENDING",
      sortOrder: 26,
      groupId: null,
    },
  });
  const stageLoanLive = await prisma.applicationStage.create({
    data: {
      name: "Loan Live",
      code: "LOAN_LIVE",
      sortOrder: 27,
      groupId: null,
    },
  });
  const stageIncompleteApplication = await prisma.applicationStage.create({
    data: {
      name: "Incomplete Application",
      code: "INCOMPLETE_APPLICATION",
      sortOrder: 30,
      groupId: null,
    },
  });
  const stageCompleteApplication = await prisma.applicationStage.create({
    data: {
      name: "Complete Application",
      code: "COMPLETE_APPLICATION",
      sortOrder: 40,
      groupId: null,
    },
  });
  const stageConsentFeeAllen = await prisma.applicationStage.create({
    data: {
      name: "Consent + Fee Receipt",
      code: "CONSENT_FEE_RECEIPT_ALLEN",
      sortOrder: 50,
      groupId: allen.id,
    },
  });
  await prisma.applicationStage.create({
    data: {
      name: "Consent + Fee Receipt",
      code: "CONSENT_FEE_RECEIPT_AAKASH",
      sortOrder: 50,
      groupId: aakash.id,
    },
  });
  await prisma.applicationStage.create({
    data: {
      name: "Admission Confirmed",
      code: "ADMISSION_CONFIRMED",
      sortOrder: 60,
      groupId: null,
    },
  });
  await prisma.applicationStage.create({
    data: {
      name: "Retention Follow-up",
      code: "RETENTION_FOLLOWUP",
      sortOrder: 70,
      groupId: null,
    },
  });

  // ---------------------------------------------------------------------
  // Module 2: Prompt Blocks (names mirror the PRD's retry-loop table tags)
  // ---------------------------------------------------------------------
  console.log("Seeding prompt blocks...");
  const introTag = await prisma.promptBlock.create({
    data: {
      name: "Intro_Tag",
      textContent:
        "Hi {{customer_name}}, thank you for showing interest in {{group_name}}. " +
        "We wanted to check in about {{student_name}}'s application at {{institute_name}}.",
      variablesList: JSON.stringify([
        "customer_name",
        "group_name",
        "student_name",
        "institute_name",
      ]),
    },
  });
  const followupUrgent = await prisma.promptBlock.create({
    data: {
      name: "Followup_Urgent",
      textContent:
        "Hi {{student_name}}, your application at {{institute_name}} is still marked as " +
        "{{current_stage}}. This is a follow-up call - can we assist you further?",
      variablesList: JSON.stringify([
        "student_name",
        "institute_name",
        "current_stage",
      ]),
    },
  });
  const finalOffer = await prisma.promptBlock.create({
    data: {
      name: "Final_Offer",
      textContent:
        "Hello {{customer_name}}, this is our final reminder for {{student_name}}'s " +
        "application at {{institute_name}}. Please respond soon to avoid losing your reserved seat.",
      variablesList: JSON.stringify([
        "customer_name",
        "student_name",
        "institute_name",
      ]),
    },
  });
  const aakashIncompleteRemind = await prisma.promptBlock.create({
    data: {
      name: "Aakash_Incomplete_Remind",
      textContent:
        "Hi {{student_name}}, we noticed you left your application for {{institute_name}} " +
        "incomplete at the {{current_stage}} stage. Please complete it at the earliest to secure your seat.",
      variablesList: JSON.stringify([
        "student_name",
        "institute_name",
        "current_stage",
      ]),
    },
  });
  const allenFeeReminderGentle = await prisma.promptBlock.create({
    data: {
      name: "Allen_FeeReminder_Gentle",
      textContent:
        "Hello {{customer_name}}, this is a reminder that a payment of Rs. {{pending_amount}} is " +
        "pending for {{student_name}}'s admission at {{institute_name}}. Kindly complete the payment before {{due_date}}.",
      variablesList: JSON.stringify([
        "customer_name",
        "pending_amount",
        "student_name",
        "institute_name",
        "due_date",
      ]),
    },
  });

  // ---------------------------------------------------------------------
  // WhatsApp Templates (mirrors Meta's read-only, pre-approved template
  // list -- this app never authors template copy, only references it).
  // ---------------------------------------------------------------------
  console.log("Seeding WhatsApp templates...");
  const waIncompleteNudge = await prisma.whatsAppTemplate.create({
    data: {
      metaTemplateId: "1187492345_incomplete_app_nudge",
      name: "incomplete_application_nudge",
      category: "UTILITY",
      language: "en_US",
      status: "APPROVED",
      bodyPreview:
        "Hi {{1}}, your application at {{2}} is still incomplete. Tap below to finish it and secure your seat.",
    },
  });
  const waFeeReminder = await prisma.whatsAppTemplate.create({
    data: {
      metaTemplateId: "1187492345_fee_due_reminder",
      name: "fee_due_reminder",
      category: "UTILITY",
      language: "en_US",
      status: "APPROVED",
      bodyPreview:
        "Hello {{1}}, a payment of Rs. {{2}} is pending for {{3}}'s admission. Please pay before {{4}}.",
    },
  });
  const waWelcome = await prisma.whatsAppTemplate.create({
    data: {
      metaTemplateId: "1187492345_welcome_intro",
      name: "welcome_intro",
      category: "MARKETING",
      language: "en_US",
      status: "APPROVED",
      bodyPreview:
        "Welcome to {{1}}, {{2}}! We're excited to help {{3}} get started. Reply anytime with questions.",
    },
  });
  await prisma.whatsAppTemplate.create({
    data: {
      metaTemplateId: "1187492345_consent_receipt",
      name: "consent_fee_receipt_confirmation",
      category: "UTILITY",
      language: "en_US",
      status: "APPROVED",
      bodyPreview:
        "Hi {{1}}, we've received your consent and fee receipt for {{2}}. Your seat is now confirmed!",
    },
  });
  await prisma.whatsAppTemplate.create({
    data: {
      metaTemplateId: "1187492345_otp_verification",
      name: "otp_verification",
      category: "AUTHENTICATION",
      language: "en_US",
      status: "APPROVED",
      bodyPreview: "{{1}} is your verification code. It expires in 10 minutes.",
    },
  });
  await prisma.whatsAppTemplate.create({
    data: {
      metaTemplateId: "1187492345_seasonal_promo_2026",
      name: "seasonal_admission_promo",
      category: "MARKETING",
      language: "en_US",
      status: "PENDING",
      bodyPreview:
        "{{1}}, early-bird admissions for the new session are open! Enroll before {{2}} for a special discount.",
    },
  });

  // ---------------------------------------------------------------------
  // Sample Applications (leads flowing through the funnel)
  // ---------------------------------------------------------------------
  console.log("Seeding applications...");
  const appAarav = await prisma.application.create({
    data: {
      studentName: "Aarav Sharma",
      customerName: "Rakesh Sharma",
      phone: "+91-9810000001",
      groupId: aakash.id,
      instituteId: aakashDelhiRop.id,
      locationId: locDelhi.id,
      educationTypeId: cbse.id,
      currentStageId: stageIncompleteApplication.id,
      leadType: "NEW_LEAD",
      applicationStatus: "INCOMPLETE",
      pendingAmount: 15000,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });
  await prisma.application.create({
    data: {
      studentName: "Isha Verma",
      customerName: "Sunil Verma",
      phone: "+91-9810000002",
      groupId: allen.id,
      instituteId: allenKota.id,
      locationId: locKota.id,
      educationTypeId: stateBoard.id,
      currentStageId: stageConsentFeeAllen.id,
      leadType: "EXISTING_LEAD",
      applicationStatus: "COMPLETE",
      pendingAmount: 8000,
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    },
  });
  await prisma.application.create({
    data: {
      studentName: "Kabir Singh",
      customerName: "Manpreet Singh",
      phone: "+91-9810000003",
      groupId: aakash.id,
      instituteId: aakashMumbai.id,
      locationId: locMumbai.id,
      educationTypeId: icse.id,
      currentStageId: stageCreditReview.id,
      leadType: "NEW_LEAD",
      applicationStatus: "INCOMPLETE",
      pendingAmount: null,
      dueDate: null,
    },
  });
  await prisma.application.create({
    data: {
      studentName: "Meera Reddy",
      customerName: "Meera Reddy",
      phone: "+91-9810000004",
      groupId: aakash.id,
      instituteId: aakashHyderabad.id,
      locationId: locHyderabad.id,
      educationTypeId: icse.id,
      currentStageId: stageLeadCaptured.id,
      leadType: "NEW_LEAD",
      applicationStatus: "INCOMPLETE",
      pendingAmount: null,
      dueDate: null,
    },
  });
  await prisma.application.create({
    data: {
      studentName: "Diya Nair",
      customerName: "Suresh Nair",
      phone: "+91-9810000006",
      groupId: allen.id,
      instituteId: allenJaipur.id,
      locationId: locJaipur.id,
      educationTypeId: stateBoard.id,
      currentStageId: stageIncompleteApplication.id,
      leadType: "NEW_LEAD",
      applicationStatus: "INCOMPLETE",
      pendingAmount: 5000,
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    },
  });
  await prisma.application.create({
    data: {
      studentName: "Yash Patel",
      customerName: "Nilesh Patel",
      phone: "+91-9810000005",
      groupId: allen.id,
      instituteId: allenBengaluru.id,
      locationId: locBengaluru.id,
      educationTypeId: stateBoard.id,
      currentStageId: stageCompleteApplication.id,
      leadType: "EXISTING_LEAD",
      applicationStatus: "RETENTION",
      pendingAmount: null,
      dueDate: null,
    },
  });

  // Module 5: a couple of ad-hoc leads brought in via Bulk Upload rather than
  // the standard system stages, so they have no GILE classification yet but
  // are still fully dial-able from the Manual 1-by-1 Dialing Grid.
  await prisma.application.create({
    data: {
      studentName: "Priya Malhotra",
      customerName: "Priya Malhotra",
      phone: "+91-9820011111",
      currentStageId: stageIncompleteApplication.id,
      leadType: "NEW_LEAD",
      applicationStatus: "INCOMPLETE",
      source: "BULK_UPLOAD",
      assignedPromptBlockId: introTag.id,
    },
  });
  await prisma.application.create({
    data: {
      studentName: "Rohan Gupta",
      customerName: "Rohan Gupta",
      phone: "+91-9820022222",
      currentStageId: stageCreditReview.id,
      leadType: "NEW_LEAD",
      applicationStatus: "INCOMPLETE",
      source: "BULK_UPLOAD",
      assignedPromptBlockId: followupUrgent.id,
    },
  });

  // ---------------------------------------------------------------------
  // Module 3: Workflow Rules as node graphs
  // ---------------------------------------------------------------------
  console.log("Seeding workflow graphs...");

  // Standard end-to-end loan funnel: every stage × (before / after / inactivity)
  // with Voice Call → WhatsApp chains, no Filter nodes.
  const standardGraph = buildStandardLoanWorkflowGraph({
    stages: [
      {
        key: "incomplete",
        label: "Incomplete",
        stageId: stageIncompleteApplication.id,
      },
      {
        key: "credit_review",
        label: "Credit Review",
        stageId: stageCreditReview.id,
      },
      {
        key: "loan_execution",
        label: "Loan Execution",
        stageId: stageLoanExecution.id,
      },
      {
        key: "disbursal_pending",
        label: "Disbursal Pending",
        stageId: stageDisbursalPending.id,
      },
      {
        key: "loan_live",
        label: "Loan Live",
        stageId: stageLoanLive.id,
      },
    ],
    promptBlockIds: [
      introTag.id,
      followupUrgent.id,
      finalOffer.id,
      aakashIncompleteRemind.id,
      allenFeeReminderGentle.id,
    ],
    whatsAppTemplateIds: [
      waIncompleteNudge.id,
      waFeeReminder.id,
      waWelcome.id,
    ],
  });

  const standardLoanFunnel = await createWorkflowGraphSeed({
    name: "Standard Loan Funnel - Full Journey",
    nodes: standardGraph.nodes.map((node) => ({
      id: node.id,
      type: node.type as WorkflowNodeType,
      x: node.position.x,
      y: node.position.y,
      data: node.data,
    })),
    edges: standardGraph.edges.map((edge) => ({
      source: edge.source,
      target: edge.target,
    })),
  });

  // ---------------------------------------------------------------------
  // Data Architecture: Call Logs + Payload Data
  // ---------------------------------------------------------------------
  console.log("Seeding call logs and payload data...");
  const call1 = await prisma.botCallLog.create({
    data: {
      applicationId: appAarav.id,
      workflowId: standardLoanFunnel.id,
      promptBlockId: introTag.id,
      attemptNumber: 1,
      status: "CONNECTED",
      scheduledAt: new Date(Date.now() - 60 * 60 * 1000),
      initiatedAt: new Date(Date.now() - 59 * 60 * 1000),
      endedAt: new Date(Date.now() - 58 * 60 * 1000),
      durationSeconds: 95,
    },
  });
  await prisma.botCallPayloadData.create({
    data: {
      callId: call1.id,
      customerIntent: "CALLBACK_REQUESTED",
      callbackTimestamp: new Date(Date.now() + 24 * 60 * 60 * 1000),
      rawTranscript:
        "Bot: Hi, this is regarding Aarav's application at Aakash Delhi ROP...\n" +
        "Customer: I'm driving right now, can you call me back tomorrow?\n" +
        "Bot: Sure, we'll call back tomorrow. Thank you!",
      variablesCaptured: JSON.stringify({
        student_name: "Aarav Sharma",
        institute_name: "Aakash Delhi ROP",
      }),
      aiConfidenceScore: 0.87,
    },
  });

  const call2 = await prisma.botCallLog.create({
    data: {
      applicationId: appAarav.id,
      workflowId: standardLoanFunnel.id,
      promptBlockId: followupUrgent.id,
      attemptNumber: 2,
      status: "NO_ANSWER",
      scheduledAt: new Date(Date.now() - 45 * 60 * 1000),
      initiatedAt: new Date(Date.now() - 45 * 60 * 1000),
      endedAt: new Date(Date.now() - 44 * 60 * 1000),
      durationSeconds: 0,
    },
  });
  await prisma.botCallPayloadData.create({
    data: {
      callId: call2.id,
      customerIntent: "UNKNOWN",
      rawTranscript: "",
      variablesCaptured: JSON.stringify({}),
      aiConfidenceScore: null,
    },
  });

  console.log("Seed complete.");
  console.log(
    `Created: 2 groups, 6 institutes, 6 locations, 5 education types, 11 stages, ` +
      `5 prompt blocks, 6 WhatsApp templates, 8 applications, 1 workflow rule, 2 call logs.`
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
