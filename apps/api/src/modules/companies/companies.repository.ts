import { prisma } from "../../shared/database/client";
import type { CreateCompanyInput, UpdateCompanyInput } from "@placivo/validation-schemas";

// The ONLY code that queries the `companies` table, per ARCHITECTURE.md §6.3/§13.
export const companiesRepository = {
  list() {
    return prisma.company.findMany({ orderBy: { name: "asc" } });
  },
  listActive() {
    return prisma.company.findMany({ where: { isActive: true }, orderBy: { name: "asc" } });
  },
  findById(id: string) {
    return prisma.company.findUnique({ where: { id } });
  },
  create(adminId: string, input: CreateCompanyInput) {
    return prisma.company.create({ data: { ...input, createdById: adminId } });
  },
  update(id: string, input: UpdateCompanyInput) {
    return prisma.company.updateMany({ where: { id }, data: input });
  },
  setActive(id: string, isActive: boolean) {
    return prisma.company.updateMany({ where: { id }, data: { isActive } });
  },
  count() {
    return prisma.company.count();
  },
};
