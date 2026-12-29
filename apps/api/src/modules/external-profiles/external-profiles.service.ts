import type { Prisma } from "@prisma/client";
import type { CreateExternalProfileInput } from "@placivo/validation-schemas";
import type { ExternalPlatform } from "@placivo/enums-constants";
import { NotFoundError, ValidationError } from "@placivo/error-definitions";
import { externalProfilesRepository } from "./external-profiles.repository";
import { fetchGithubStatistics, GithubSyncError } from "./adapters/github.adapter";
import { fetchLeetcodeStatistics, LeetcodeSyncError } from "./adapters/leetcode.adapter";

// external-profiles module's public interface. Every consumer (Talent
// Profile completeness, future Skill Gap/Resume modules) reads connections
// through this service — never the repository directly — per
// ARCHITECTURE.md §6.3. Connecting a platform is always manual-entry
// (source = USER_ENTERED); `sync` is the adapter-based statistics refresh
// (INTEG-004) — per spec §15.7, MVP for GitHub, best-effort for LeetCode —
// which writes back source = API_IMPORTED and never touches
// verificationStatus (imported data is never auto-VERIFIED).
export const externalProfilesService = {
  list: (studentId: string) => externalProfilesRepository.list(studentId),

  connect: (studentId: string, input: CreateExternalProfileInput) =>
    externalProfilesRepository.upsert(studentId, input),

  async disconnect(studentId: string, platform: ExternalPlatform) {
    await externalProfilesRepository.remove(studentId, platform);
  },

  async sync(studentId: string, platform: ExternalPlatform) {
    const profile = await externalProfilesRepository.findOne(studentId, platform);
    if (!profile) throw new NotFoundError("External profile");

    const username = profile.username ?? extractUsername(platform, profile.profileUrl);
    if (!username) {
      throw new ValidationError("No username to sync — reconnect this platform with a username");
    }

    try {
      const statistics = await fetchStatistics(platform, username);
      return externalProfilesRepository.updateStatistics(
        studentId,
        platform,
        statistics as unknown as Prisma.InputJsonValue,
        new Date(),
      );
    } catch (error) {
      // Sync failure is surfaced to the student without blocking the rest of
      // profile use; last-known-good statistics are left untouched (spec
      // §13's "External integration failure" edge case).
      if (error instanceof GithubSyncError || error instanceof LeetcodeSyncError) {
        throw new ValidationError(error.message);
      }
      throw error;
    }
  },
};

function fetchStatistics(platform: ExternalPlatform, username: string) {
  if (platform === "GITHUB") return fetchGithubStatistics(username);
  if (platform === "LEETCODE") return fetchLeetcodeStatistics(username);
  throw new ValidationError(`Live sync isn't available for ${platform} yet`);
}

function extractUsername(platform: ExternalPlatform, profileUrl: string): string | null {
  try {
    const segments = new URL(profileUrl).pathname.split("/").filter(Boolean);
    if (platform === "GITHUB") return segments[0] ?? null;
    if (platform === "LEETCODE") return segments[segments[0] === "u" ? 1 : 0] ?? null;
    return null;
  } catch {
    return null;
  }
}
