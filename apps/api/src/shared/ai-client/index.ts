import type { AICapability } from "@placivo/enums-constants";
import { auditService } from "../../modules/audit";
import { config } from "../config";
import type { GeneratedResumePayload, ResumeExtractionPayload } from "./types";

export class AIServiceError extends Error {}

function toCamel(key: string): string {
  return key.replace(/_([a-z0-9])/g, (_match, c: string) => c.toUpperCase());
}

// apps/ai speaks Python's snake_case; the rest of apps/api speaks camelCase.
// This boundary is the one place that translates, so no consumer of
// ai-client needs to know apps/ai is Python.
function camelizeDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(camelizeDeep);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [toCamel(k), camelizeDeep(v)]),
    );
  }
  return value;
}

// Every apps/ai call goes through here: one fetch, one AIInteractionLog entry
// (success or failure), a typed camelCased result. Per ARCHITECTURE.md §12.2,
// this client is the single choke point so no capability can forget to log.
async function callAiCapability<T>(params: {
  studentId: string | null;
  path: string;
  capability: AICapability;
  promptVersion: string;
  payload: unknown;
}): Promise<T> {
  const start = Date.now();
  const logFailure = (errorMessage: string) =>
    auditService.logAIInteraction({
      studentId: params.studentId,
      capability: params.capability,
      promptVersion: params.promptVersion,
      model: "unknown",
      status: "FAILURE",
      latencyMs: Date.now() - start,
      errorMessage,
    });

  let response: Response;
  try {
    response = await fetch(`${config.aiServiceUrl}${params.path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Service-Token": config.aiServiceToken },
      body: JSON.stringify(params.payload),
    });
  } catch (error) {
    await logFailure(error instanceof Error ? error.message : "AI service unreachable");
    throw new AIServiceError("Could not reach the AI service. Is apps/ai running?");
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { detail?: string };
    const message =
      typeof body.detail === "string" ? body.detail : `AI service returned ${response.status}`;
    await logFailure(message);
    throw new AIServiceError(message);
  }

  const body = (await response.json()) as { model: string; result: unknown };
  await auditService.logAIInteraction({
    studentId: params.studentId,
    capability: params.capability,
    promptVersion: params.promptVersion,
    model: body.model,
    status: "SUCCESS",
    latencyMs: Date.now() - start,
  });

  return camelizeDeep(body.result) as T;
}

// apps/api's only caller of apps/ai, per ARCHITECTURE.md §12.2.
export const aiClient = {
  extractResume(params: { studentId: string; fileBuffer: Buffer; mimeType: string }) {
    return callAiCapability<ResumeExtractionPayload>({
      studentId: params.studentId,
      path: "/extraction/resume",
      capability: "RESUME_EXTRACTION",
      promptVersion: "resume_extraction/v1",
      payload: { file_base64: params.fileBuffer.toString("base64"), mime_type: params.mimeType },
    });
  },

  // ATS Resume Builder (roadmap RESUME-009/010, profile-driven). `profile` is
  // the student's assembled Talent Profile; apps/ai rewrites it into
  // schema-validated ATS resume content.
  generateResume(params: { studentId: string; profile: unknown }) {
    return callAiCapability<GeneratedResumePayload>({
      studentId: params.studentId,
      path: "/generation/resume",
      capability: "RESUME_GENERATION",
      promptVersion: "resume_generation/v1",
      payload: { profile: params.profile },
    });
  },
};
