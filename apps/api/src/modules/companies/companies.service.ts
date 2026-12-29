import { NotFoundError, ConflictError } from "@placivo/error-definitions";
import type { CreateCompanyInput, UpdateCompanyInput } from "@placivo/validation-schemas";
import { companiesRepository } from "./companies.repository";

function isUniqueConstraintError(error: unknown): boolean {
  return typeof error === "object" && error !== null && (error as { code?: string }).code === "P2002";
}

export const companiesService = {
  list: () => companiesRepository.list(),
  listActive: () => companiesRepository.listActive(),

  async getById(id: string) {
    const company = await companiesRepository.findById(id);
    if (!company) throw new NotFoundError("Company");
    return company;
  },

  async create(adminId: string, input: CreateCompanyInput) {
    try {
      return await companiesRepository.create(adminId, input);
    } catch (error) {
      if (isUniqueConstraintError(error)) throw new ConflictError("A company with this name already exists");
      throw error;
    }
  },

  async update(id: string, input: UpdateCompanyInput) {
    try {
      const result = await companiesRepository.update(id, input);
      if (result.count === 0) throw new NotFoundError("Company");
    } catch (error) {
      if (isUniqueConstraintError(error)) throw new ConflictError("A company with this name already exists");
      throw error;
    }
    return companiesRepository.findById(id);
  },

  // Soft-delete only — companies referenced by historical jobs must never be
  // hard-deleted, per PROJECT_SPECIFICATION.md §5.3.
  async setActive(id: string, isActive: boolean) {
    const result = await companiesRepository.setActive(id, isActive);
    if (result.count === 0) throw new NotFoundError("Company");
    return companiesRepository.findById(id);
  },

  // Exposed for the `jobs` module to validate a companyId before creating a
  // Job — never a direct repository import across the module boundary.
  async assertExistsAndActive(id: string) {
    const company = await companiesRepository.findById(id);
    if (!company) throw new NotFoundError("Company");
    if (!company.isActive) throw new ConflictError("Cannot create a job for a deactivated company");
    return company;
  },

  count: () => companiesRepository.count(),
};
