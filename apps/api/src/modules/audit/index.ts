// Public interface of the `audit` module — per ARCHITECTURE.md §6.3, this is
// the ONLY file other modules may import from. No router yet: there is no
// admin UI to view AIInteractionLog entries this pass (that's
// ADMINUI-007/OBS-003) — this module is write/query-only via the service.
export { auditService } from "./audit.service";
