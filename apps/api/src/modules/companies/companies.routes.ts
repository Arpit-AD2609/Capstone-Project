import { Router } from "express";
import { createCompanySchema, updateCompanySchema } from "@placivo/validation-schemas";
import { asyncHandler } from "../../shared/middleware/error.middleware";
import { validateBody } from "../../shared/middleware/validate.middleware";
import { companiesService } from "./companies.service";

export const companiesRouter = Router();

companiesRouter.get(
  "/",
  asyncHandler(async (req, res) => res.json({ data: await companiesService.list() })),
);

companiesRouter.get(
  "/:id",
  asyncHandler(async (req, res) => res.json({ data: await companiesService.getById(req.params.id) })),
);

companiesRouter.post(
  "/",
  validateBody(createCompanySchema),
  asyncHandler(async (req, res) => {
    res.status(201).json({ data: await companiesService.create(req.adminId, req.body) });
  }),
);

companiesRouter.put(
  "/:id",
  validateBody(updateCompanySchema),
  asyncHandler(async (req, res) => {
    res.json({ data: await companiesService.update(req.params.id, req.body) });
  }),
);

// Soft-delete only, per PROJECT_SPECIFICATION.md §5.3 — companies referenced
// by historical jobs must never be hard-deleted.
companiesRouter.post(
  "/:id/deactivate",
  asyncHandler(async (req, res) => {
    res.json({ data: await companiesService.setActive(req.params.id, false) });
  }),
);

companiesRouter.post(
  "/:id/reactivate",
  asyncHandler(async (req, res) => {
    res.json({ data: await companiesService.setActive(req.params.id, true) });
  }),
);
