import { Router } from "express";
import { createCertificationSchema, updateCertificationSchema } from "@placivo/validation-schemas";
import { ValidationError } from "@placivo/error-definitions";
import { asyncHandler } from "../../../shared/middleware/error.middleware";
import { validateBody } from "../../../shared/middleware/validate.middleware";
import { documentUpload } from "../../../shared/middleware/upload.middleware";
import { certificationsService } from "./certifications.service";

export const certificationsRouter = Router();

certificationsRouter.get(
  "/",
  asyncHandler(async (req, res) => res.json({ data: await certificationsService.list(req.studentId) })),
);

certificationsRouter.post(
  "/",
  validateBody(createCertificationSchema),
  asyncHandler(async (req, res) =>
    res.status(201).json({ data: await certificationsService.create(req.studentId, req.body) }),
  ),
);

certificationsRouter.put(
  "/:id",
  validateBody(updateCertificationSchema),
  asyncHandler(async (req, res) =>
    res.json({ data: await certificationsService.update(req.studentId, req.params.id, req.body) }),
  ),
);

certificationsRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await certificationsService.remove(req.studentId, req.params.id);
    res.status(204).send();
  }),
);

certificationsRouter.post(
  "/:id/file",
  documentUpload.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new ValidationError("No file provided");
    res
      .status(201)
      .json({ data: await certificationsService.uploadFile(req.studentId, req.params.id, req.file) });
  }),
);

certificationsRouter.get(
  "/:id/file",
  asyncHandler(async (req, res) => {
    const { buffer, fileType } = await certificationsService.downloadFile(req.studentId, req.params.id);
    res.setHeader("Content-Type", fileType);
    res.setHeader("Content-Disposition", "inline");
    res.send(buffer);
  }),
);
