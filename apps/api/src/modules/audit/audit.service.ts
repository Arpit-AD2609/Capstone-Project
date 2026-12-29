import { auditRepository } from "./audit.repository";
import type { LogAIInteractionInput } from "./types";

// The single choke point every shared/ai-client call writes through, per
// ARCHITECTURE.md §12.2 — so no AI capability can forget to log itself.
// Logging failures are swallowed (not re-thrown): a broken audit trail must
// never take down the feature it's observing.
export const auditService = {
  async logAIInteraction(data: LogAIInteractionInput) {
    try {
      await auditRepository.createAIInteractionLog(data);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Failed to write AIInteractionLog", error);
    }
  },
};
