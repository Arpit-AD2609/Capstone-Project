// Public interface of the `companies` module — per ARCHITECTURE.md §6.3, this
// is the ONLY file other modules (e.g. `jobs`) may import from.
export { companiesRouter } from "./companies.routes";
export { companiesService } from "./companies.service";
