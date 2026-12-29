import { Router } from "express";
import { createHackathonSchema, updateHackathonSchema } from "@placivo/validation-schemas";
import { asyncHandler } from "../../../shared/middleware/error.middleware";
import { validateBody } from "../../../shared/middleware/validate.middleware";
import { documentUpload } from "../../../shared/middleware/upload.middleware";
import { ValidationError } from "@placivo/error-definitions";
import { hackathonsService } from "./hackathons.service";

export const hackathonsRouter = Router();

hackathonsRouter.get(
  "/",
  asyncHandler(async (req, res) => res.json({ data: await hackathonsService.list(req.studentId) })),
);

hackathonsRouter.post(
  "/",
  validateBody(createHackathonSchema),
  asyncHandler(async (req, res) =>
    res.status(201).json({ data: await hackathonsService.create(req.studentId, req.body) }),
  ),
);

hackathonsRouter.put(
  "/:id",
  validateBody(updateHackathonSchema),
  asyncHandler(async (req, res) =>
    res.json({ data: await hackathonsService.update(req.studentId, req.params.id, req.body) }),
  ),
);

hackathonsRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await hackathonsService.remove(req.studentId, req.params.id);
    res.status(204).send();
  }),
);

hackathonsRouter.post(
  "/:id/certificate",
  documentUpload.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new ValidationError("No file provided");
    res.status(201).json({ data: await hackathonsService.uploadCertificate(req.studentId, req.params.id, req.file) });
  }),
);

hackathonsRouter.get(
  "/:id/certificate",
  asyncHandler(async (req, res) => {
    const { buffer, fileType } = await hackathonsService.downloadCertificate(req.studentId, req.params.id);
    res.setHeader("Content-Type", fileType);
    res.setHeader("Content-Disposition", "inline");
    res.send(buffer);
  }),
);
