import { Router } from "express";
import { createSkillSchema, updateSkillSchema } from "@placivo/validation-schemas";
import { asyncHandler } from "../../../shared/middleware/error.middleware";
import { validateBody } from "../../../shared/middleware/validate.middleware";
import { skillsService } from "./skills.service";

export const skillsRouter = Router();

skillsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json({ data: await skillsService.list(req.studentId) });
  }),
);

skillsRouter.post(
  "/",
  validateBody(createSkillSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json({ data: await skillsService.create(req.studentId, req.body) });
  }),
);

skillsRouter.put(
  "/:id",
  validateBody(updateSkillSchema),
  asyncHandler(async (req, res) => {
    res.json({ data: await skillsService.update(req.studentId, req.params.id, req.body) });
  }),
);

skillsRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await skillsService.remove(req.studentId, req.params.id);
    res.status(204).send();
  }),
);
