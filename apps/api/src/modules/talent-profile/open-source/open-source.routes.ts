import { Router } from "express";
import { createOpenSourceSchema, updateOpenSourceSchema } from "@placivo/validation-schemas";
import { ValidationError } from "@placivo/error-definitions";
import { asyncHandler } from "../../../shared/middleware/error.middleware";
import { validateBody } from "../../../shared/middleware/validate.middleware";
import { documentUpload } from "../../../shared/middleware/upload.middleware";
import { openSourceService } from "./open-source.service";

export const openSourceRouter = Router();

openSourceRouter.get(
  "/",
  asyncHandler(async (req, res) => res.json({ data: await openSourceService.list(req.studentId) })),
);

openSourceRouter.post(
  "/",
  validateBody(createOpenSourceSchema),
  asyncHandler(async (req, res) =>
    res.status(201).json({ data: await openSourceService.create(req.studentId, req.body) }),
  ),
);

openSourceRouter.put(
  "/:id",
  validateBody(updateOpenSourceSchema),
  asyncHandler(async (req, res) =>
    res.json({ data: await openSourceService.update(req.studentId, req.params.id, req.body) }),
  ),
);

openSourceRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await openSourceService.remove(req.studentId, req.params.id);
    res.status(204).send();
  }),
);

openSourceRouter.post(
  "/:id/evidence",
  documentUpload.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new ValidationError("No file provided");
    res.status(201).json({ data: await openSourceService.uploadEvidence(req.studentId, req.params.id, req.file) });
  }),
);

openSourceRouter.get(
  "/:id/evidence",
  asyncHandler(async (req, res) => {
    const { buffer, fileType } = await openSourceService.downloadEvidence(req.studentId, req.params.id);
    res.setHeader("Content-Type", fileType);
    res.setHeader("Content-Disposition", "inline");
    res.send(buffer);
  }),
);
