import { Router } from "express";
import { ValidationError } from "@placivo/error-definitions";
import {
  confirmResumeExtractionSchema,
  generateResumeSchema,
  setResumeTemplateSchema,
} from "@placivo/validation-schemas";
import { asyncHandler } from "../../shared/middleware/error.middleware";
import { documentUpload } from "../../shared/middleware/upload.middleware";
import { validateBody } from "../../shared/middleware/validate.middleware";
import { resumesService } from "./resumes.service";

export const resumesRouter = Router();

// ATS Resume Builder (RESUME-009/010). Self-scoped: the whole Talent Profile
// is read from req.studentId server-side; the body only names a template.
resumesRouter.post(
  "/generate",
  validateBody(generateResumeSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json({ data: await resumesService.generateResume(req.studentId, req.body) });
  }),
);

resumesRouter.get(
  "/:id/content",
  asyncHandler(async (req, res) => {
    res.json({ data: await resumesService.getGeneratedContent(req.studentId, req.params.id) });
  }),
);

resumesRouter.put(
  "/:id/template",
  validateBody(setResumeTemplateSchema),
  asyncHandler(async (req, res) => {
    res.json({ data: await resumesService.setTemplate(req.studentId, req.params.id, req.body.templateId) });
  }),
);

resumesRouter.get(
  "/",
  asyncHandler(async (req, res) => res.json({ data: await resumesService.list(req.studentId) })),
);

resumesRouter.post(
  "/",
  documentUpload.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new ValidationError("No file provided");
    res.status(201).json({ data: await resumesService.upload(req.studentId, req.file) });
  }),
);

resumesRouter.get(
  "/:id/download",
  asyncHandler(async (req, res) => {
    const { buffer, filename, fileType } = await resumesService.download(req.studentId, req.params.id);
    res.setHeader("Content-Type", fileType);
    res.setHeader("Content-Disposition", `attachment; filename="${encodeURIComponent(filename)}"`);
    res.send(buffer);
  }),
);

// Same file as /download, served inline rather than as an attachment — used
// by the dashboard's resume "view" button so clicking it previews the file
// instead of triggering a browser download.
resumesRouter.get(
  "/:id/preview",
  asyncHandler(async (req, res) => {
    const { buffer, fileType } = await resumesService.download(req.studentId, req.params.id);
    res.setHeader("Content-Type", fileType);
    res.setHeader("Content-Disposition", "inline");
    res.send(buffer);
  }),
);

resumesRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await resumesService.archive(req.studentId, req.params.id);
    res.status(204).send();
  }),
);

// RESUME-004/005 — the pending AI extraction a student reviews before it's
// allowed to touch any talent-profile table.
resumesRouter.get(
  "/:id/extraction",
  asyncHandler(async (req, res) => {
    res.json({ data: await resumesService.getExtraction(req.studentId, req.params.id) });
  }),
);

// RESUME-006 — confirms the (possibly edited) extraction and writes it back
// through each owning submodule's service interface.
resumesRouter.post(
  "/:id/extraction/confirm",
  validateBody(confirmResumeExtractionSchema),
  asyncHandler(async (req, res) => {
    await resumesService.confirmExtraction(req.studentId, req.params.id, req.body);
    res.status(204).send();
  }),
);

resumesRouter.post(
  "/:id/extraction/discard",
  asyncHandler(async (req, res) => {
    await resumesService.discardExtraction(req.studentId, req.params.id);
    res.status(204).send();
  }),
);
