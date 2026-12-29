import type { Prisma } from "@prisma/client";
import { prisma } from "../../shared/database/client";
import type { CreateExternalProfileInput } from "@placivo/validation-schemas";
import type { ExternalPlatform } from "@placivo/enums-constants";

// INTEG-002 — the generic ExternalPlatformProfile table. Manual entry is
// source = USER_ENTERED; adapter-synced statistics (INTEG-004, see
// adapters/) are written back as source = API_IMPORTED — see
// external-profiles.service.ts.
export const externalProfilesRepository = {
  list(studentId: string) {
    return prisma.externalPlatformProfile.findMany({ where: { studentId }, orderBy: { platform: "asc" } });
  },
  findOne(studentId: string, platform: ExternalPlatform) {
    return prisma.externalPlatformProfile.findUnique({ where: { studentId_platform: { studentId, platform } } });
  },
  upsert(studentId: string, input: CreateExternalProfileInput) {
    return prisma.externalPlatformProfile.upsert({
      where: { studentId_platform: { studentId, platform: input.platform } },
      create: { studentId, ...input, source: "USER_ENTERED" },
      update: { username: input.username, profileUrl: input.profileUrl },
    });
  },
  remove(studentId: string, platform: CreateExternalProfileInput["platform"]) {
    return prisma.externalPlatformProfile.deleteMany({ where: { studentId, platform } });
  },
  count(studentId: string) {
    return prisma.externalPlatformProfile.count({ where: { studentId } });
  },
  updateStatistics(
    studentId: string,
    platform: ExternalPlatform,
    statistics: Prisma.InputJsonValue,
    syncedAt: Date,
  ) {
    return prisma.externalPlatformProfile.update({
      where: { studentId_platform: { studentId, platform } },
      data: { statistics, lastSyncedAt: syncedAt, source: "API_IMPORTED" },
    });
  },
};
