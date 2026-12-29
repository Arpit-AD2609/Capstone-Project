// Public interface of the `jobs` module — per ARCHITECTURE.md §6.3, this is
// the ONLY file other modules may import from.
export { jobsRouter } from "./jobs.routes";
export { jobsService } from "./jobs.service";
