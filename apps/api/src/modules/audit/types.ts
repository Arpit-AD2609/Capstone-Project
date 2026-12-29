import type { AICapability, AIInteractionStatus } from "@placivo/enums-constants";

// Narrower than the full AuditLog module envisioned in
// IMPLEMENTATION_ROADMAP.md's AUDIT-001 (T&P Admin actions, denied
// cross-student access) — that module doesn't exist yet. This covers only
// the AIInteractionLog piece the roadmap calls out as "owned by this same
// audit module" and needed by the first real shared/ai-client caller.
export interface LogAIInteractionInput {
  studentId: string | null;
  capability: AICapability;
  promptVersion: string;
  model: string;
  status: AIInteractionStatus;
  latencyMs: number;
  errorMessage?: string;
}
