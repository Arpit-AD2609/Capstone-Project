import { Router } from "express";
import { createJobSchema, updateJobSchema } from "@placivo/validation-schemas";
import { JOB_STATUSES } from "@placivo/enums-constants";
import type { JobStatus } from "@placivo/enums-constants";
import { asyncHandler } from "../../shared/middleware/error.middleware";
import { validateBody } from "../../shared/middleware/validate.middleware";
import { jobsService } from "./jobs.service";

export const jobsRouter = Router();

function parseStatusFilter(value: unknown): JobStatus | undefined {
  return typeof value === "string" && (JOB_STATUSES as readonly string[]).includes(value)
    ? (value as JobStatus)
    : undefined;
}

jobsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const status = parseStatusFilter(req.query.status);
    const companyId = typeof req.query.companyId === "string" ? req.query.companyId : undefined;
    res.json({ data: await jobsService.list({ status, companyId }) });
  }),
);

jobsRouter.get(
  "/:id",
  asyncHandler(async (req, res) => res.json({ data: await jobsService.getById(req.params.id) })),
);

jobsRouter.post(
  "/",
  validateBody(createJobSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json({ data: await jobsService.create(req.adminId, req.body) });
  }),
);

jobsRouter.put(
  "/:id",
  validateBody(updateJobSchema),
  asyncHandler(async (req, res) => {
    res.json({ data: await jobsService.update(req.params.id, req.body) });
  }),
);

jobsRouter.post(
  "/:id/publish",
  asyncHandler(async (req, res) => res.json({ data: await jobsService.publish(req.params.id) })),
);

jobsRouter.post(
  "/:id/close",
  asyncHandler(async (req, res) => res.json({ data: await jobsService.close(req.params.id) })),
);
