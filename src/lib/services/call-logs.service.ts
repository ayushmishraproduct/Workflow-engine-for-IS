import type {
  BotCallLog,
  BotCallPayloadData,
  CustomerIntent,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type {
  BotCallLogDTO,
  BotCallPayloadDataDTO,
  CallExportRowDTO,
  TriggerCallResult,
} from "@/types/domain";

export class ApplicationNotFoundError extends Error {
  constructor(id: string) {
    super(`Application "${id}" was not found.`);
    this.name = "ApplicationNotFoundError";
  }
}

export function toBotCallLogDTO(record: BotCallLog): BotCallLogDTO {
  return {
    id: record.id,
    applicationId: record.applicationId,
    workflowId: record.workflowId,
    promptBlockId: record.promptBlockId,
    attemptNumber: record.attemptNumber,
    status: record.status,
    scheduledAt: record.scheduledAt ? record.scheduledAt.toISOString() : null,
    initiatedAt: record.initiatedAt ? record.initiatedAt.toISOString() : null,
    endedAt: record.endedAt ? record.endedAt.toISOString() : null,
    durationSeconds: record.durationSeconds,
  };
}

export function toBotCallPayloadDataDTO(
  record: BotCallPayloadData
): BotCallPayloadDataDTO {
  return {
    id: record.id,
    callId: record.callId,
    customerIntent: record.customerIntent,
    callbackTimestamp: record.callbackTimestamp
      ? record.callbackTimestamp.toISOString()
      : null,
    rawTranscript: record.rawTranscript,
    variablesCaptured: JSON.parse(record.variablesCaptured) as Record<string, string>,
    aiConfidenceScore: record.aiConfidenceScore,
  };
}

// A small weighted pool of plausible outcomes for a simulated bot call, used
// in place of an actual telephony/AI integration for this demo build.
const MOCK_OUTCOMES: Array<{
  intent: CustomerIntent;
  weight: number;
  transcript: (name: string, stage: string) => string;
  minDuration: number;
  maxDuration: number;
}> = [
  {
    intent: "INTERESTED",
    weight: 3,
    minDuration: 45,
    maxDuration: 140,
    transcript: (name, stage) =>
      `Bot: Hi ${name}, this is regarding your application currently at the ${stage} stage.\n` +
      `${name}: Yes, I'm still interested, please tell me more.\n` +
      `Bot: Great! I've noted your interest and a counsellor will follow up shortly.\n` +
      `${name}: Sounds good, thank you.`,
  },
  {
    intent: "CALLBACK_REQUESTED",
    weight: 2,
    minDuration: 20,
    maxDuration: 60,
    transcript: (name) =>
      `Bot: Hi ${name}, is now a good time to talk about your application?\n` +
      `${name}: I'm a bit busy right now, can you call me back later today?\n` +
      `Bot: Of course, we'll call back later today. Thank you!`,
  },
  {
    intent: "NOT_INTERESTED",
    weight: 1,
    minDuration: 15,
    maxDuration: 40,
    transcript: (name) =>
      `Bot: Hi ${name}, calling about your pending application.\n` +
      `${name}: I'm no longer interested, please remove me from the list.\n` +
      `Bot: Understood, I've noted your preference. Have a good day.`,
  },
  {
    intent: "INCORRECT_NUMBER",
    weight: 1,
    minDuration: 5,
    maxDuration: 15,
    transcript: () =>
      `Bot: Hello, am I speaking with the applicant?\n` +
      `Recipient: No, you have the wrong number.\n` +
      `Bot: Apologies for the inconvenience. Goodbye.`,
  },
];

function pickWeighted<T extends { weight: number }>(pool: T[]): T {
  const totalWeight = pool.reduce((sum, item) => sum + item.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const item of pool) {
    roll -= item.weight;
    if (roll <= 0) return item;
  }
  return pool[pool.length - 1];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Module 5: Manual 1-by-1 Dialing.
 *
 * Simulates a bot voice call for a single lead: records a new
 * `bot_call_logs` attempt (status CONNECTED) and a matching
 * `bot_call_payload_data` row with a mock transcript/intent, since this
 * demo has no live telephony/AI backend wired up. Returns both records so
 * the UI can flash the transcript immediately after the DB write commits.
 */
export async function triggerManualCall(
  applicationId: string
): Promise<TriggerCallResult> {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { currentStage: true },
  });
  if (!application) {
    throw new ApplicationNotFoundError(applicationId);
  }

  const previousAttempts = await prisma.botCallLog.count({
    where: { applicationId },
  });

  const outcome = pickWeighted(MOCK_OUTCOMES);
  const durationSeconds = randomInt(outcome.minDuration, outcome.maxDuration);
  const now = new Date();
  const endedAt = new Date(now.getTime() + durationSeconds * 1000);

  const { callLog, payload } = await prisma.$transaction(async (tx) => {
    const callLog = await tx.botCallLog.create({
      data: {
        applicationId,
        workflowId: null,
        promptBlockId: application.assignedPromptBlockId,
        attemptNumber: previousAttempts + 1,
        status: "CONNECTED",
        scheduledAt: now,
        initiatedAt: now,
        endedAt,
        durationSeconds,
      },
    });
    const payload = await tx.botCallPayloadData.create({
      data: {
        callId: callLog.id,
        customerIntent: outcome.intent,
        callbackTimestamp:
          outcome.intent === "CALLBACK_REQUESTED"
            ? new Date(now.getTime() + 4 * 60 * 60 * 1000)
            : null,
        rawTranscript: outcome.transcript(
          application.studentName,
          application.currentStage.name
        ),
        variablesCaptured: JSON.stringify({
          student_name: application.studentName,
          current_stage: application.currentStage.name,
        }),
        aiConfidenceScore: Number((0.7 + Math.random() * 0.3).toFixed(2)),
      },
    });
    return { callLog, payload };
  });

  return {
    callLog: toBotCallLogDTO(callLog),
    payload: toBotCallPayloadDataDTO(payload),
  };
}

/** Flattened call + payload rows for the "Download Consolidated Report" CSV export. */
export async function listCallLogsForExport(): Promise<CallExportRowDTO[]> {
  const logs = await prisma.botCallLog.findMany({
    include: {
      application: true,
      workflow: true,
      payload: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return logs.map((log) => ({
    callId: log.id,
    applicationId: log.applicationId,
    studentName: log.application.studentName,
    phone: log.application.phone,
    workflowName: log.workflow?.name ?? null,
    attemptNumber: log.attemptNumber,
    status: log.status,
    customerIntent: log.payload?.customerIntent ?? null,
    transcript: log.payload?.rawTranscript ?? "",
    durationSeconds: log.durationSeconds,
    scheduledAt: log.scheduledAt ? log.scheduledAt.toISOString() : null,
    initiatedAt: log.initiatedAt ? log.initiatedAt.toISOString() : null,
  }));
}
