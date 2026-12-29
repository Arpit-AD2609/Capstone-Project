import { Router } from "express";
import { createExternalProfileSchema } from "@placivo/validation-schemas";
import { EXTERNAL_PLATFORMS, type ExternalPlatform } from "@placivo/enums-constants";
import { ValidationError } from "@placivo/error-definitions";
import { asyncHandler } from "../../shared/middleware/error.middleware";
import { validateBody } from "../../shared/middleware/validate.middleware";
import { externalProfilesService } from "./external-profiles.service";

export const externalProfilesRouter = Router();

externalProfilesRouter.get(
  "/",
  asyncHandler(async (req, res) => res.json({ data: await externalProfilesService.list(req.studentId) })),
);

// Connect (or update) one platform — idempotent by design, matching the
// "connect" mental model rather than exposing raw record IDs to the client.
externalProfilesRouter.put(
  "/:platform",
  validateBody(createExternalProfileSchema.omit({ platform: true })),
  asyncHandler(async (req, res) => {
    const platform = req.params.platform.toUpperCase() as ExternalPlatform;
    if (!EXTERNAL_PLATFORMS.includes(platform)) {
      throw new ValidationError(`Unknown platform: ${req.params.platform}`);
    }
    const data = await externalProfilesService.connect(req.studentId, { ...req.body, platform });
    res.status(200).json({ data });
  }),
);

// INTEG-004 — refreshes `statistics` from the platform's own API/adapter.
// Best-effort per spec §15.7: a failed sync returns 400 with a clear reason
// rather than silently clearing or fabricating statistics.
externalProfilesRouter.post(
  "/:platform/sync",
  asyncHandler(async (req, res) => {
    const platform = req.params.platform.toUpperCase() as ExternalPlatform;
    if (!EXTERNAL_PLATFORMS.includes(platform)) {
      throw new ValidationError(`Unknown platform: ${req.params.platform}`);
    }
    const data = await externalProfilesService.sync(req.studentId, platform);
    res.status(200).json({ data });
  }),
);

externalProfilesRouter.delete(
  "/:platform",
  asyncHandler(async (req, res) => {
    const platform = req.params.platform.toUpperCase() as ExternalPlatform;
    if (!EXTERNAL_PLATFORMS.includes(platform)) {
      throw new ValidationError(`Unknown platform: ${req.params.platform}`);
    }
    await externalProfilesService.disconnect(req.studentId, platform);
    res.status(204).send();
  }),
);
