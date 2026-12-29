import { prisma } from "../../shared/database/client";
import type { LogAIInteractionInput } from "./types";

export const auditRepository = {
  createAIInteractionLog(data: LogAIInteractionInput) {
    return prisma.aIInteractionLog.create({ data });
  },
};
