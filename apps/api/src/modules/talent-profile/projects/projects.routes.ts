import { Router } from "express";
import { createProjectSchema, updateProjectSchema } from "@placivo/validation-schemas";
import { asyncHandler } from "../../../shared/middleware/error.middleware";
import { validateBody } from "../../../shared/middleware/validate.middleware";
import { projectsService } from "./projects.service";

export const projectsRouter = Router();

projectsRouter.get(
  "/",
  asyncHandler(async (req, res) => res.json({ data: await projectsService.list(req.studentId) })),
);

projectsRouter.post(
  "/",
  validateBody(createProjectSchema),
  asyncHandler(async (req, res) => res.status(201).json({ data: await projectsService.create(req.studentId, req.body) })),
);

projectsRouter.put(
  "/:id",
  validateBody(updateProjectSchema),
  asyncHandler(async (req, res) =>
    res.json({ data: await projectsService.update(req.studentId, req.params.id, req.body) }),
  ),
);

projectsRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await projectsService.remove(req.studentId, req.params.id);
    res.status(204).send();
  }),
);
