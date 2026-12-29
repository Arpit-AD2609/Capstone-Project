import { Router } from "express";
import { createExperienceSchema, updateExperienceSchema } from "@placivo/validation-schemas";
import { asyncHandler } from "../../../shared/middleware/error.middleware";
import { validateBody } from "../../../shared/middleware/validate.middleware";
import { experienceService } from "./experience.service";

export const experienceRouter = Router();

experienceRouter.get(
  "/",
  asyncHandler(async (req, res) => res.json({ data: await experienceService.list(req.studentId) })),
);

experienceRouter.post(
  "/",
  validateBody(createExperienceSchema),
  asyncHandler(async (req, res) =>
    res.status(201).json({ data: await experienceService.create(req.studentId, req.body) }),
  ),
);

experienceRouter.put(
  "/:id",
  validateBody(updateExperienceSchema),
  asyncHandler(async (req, res) =>
    res.json({ data: await experienceService.update(req.studentId, req.params.id, req.body) }),
  ),
);

experienceRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await experienceService.remove(req.studentId, req.params.id);
    res.status(204).send();
  }),
);
