import { Router } from "express";
import { updateStudentProfileSchema } from "@placivo/validation-schemas";
import { ValidationError } from "@placivo/error-definitions";
import { asyncHandler } from "../../shared/middleware/error.middleware";
import { documentUpload } from "../../shared/middleware/upload.middleware";
import { validateBody } from "../../shared/middleware/validate.middleware";
import { studentsService } from "./students.service";

export const studentsRouter = Router();

// GET/PUT /profile/me — PROFILE-002. Self-scoped: studentId comes only from
// req.studentId (set by the auth middleware), never from a client-supplied
// param, per FR-002 / CLAUDE.md §4.
studentsRouter.get(
  "/me",
  asyncHandler(async (req, res) => {
    const profile = await studentsService.getProfile(req.studentId);
    res.json({ data: profile });
  }),
);

studentsRouter.put(
  "/me",
  validateBody(updateStudentProfileSchema),
  asyncHandler(async (req, res) => {
    const profile = await studentsService.updateProfile(req.studentId, req.body);
    res.json({ data: profile });
  }),
);

// PROFILE-002 — uploaded avatar. Self-scoped like every /me route: the id
// comes from req.studentId, so there is no cross-student surface here.
studentsRouter.post(
  "/me/photo",
  documentUpload.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new ValidationError("No file provided");
    const profile = await studentsService.uploadPhoto(req.studentId, req.file);
    res.status(201).json({ data: profile });
  }),
);

studentsRouter.get(
  "/me/photo",
  asyncHandler(async (req, res) => {
    const { buffer, fileType } = await studentsService.getPhoto(req.studentId);
    res.setHeader("Content-Type", fileType);
    res.setHeader("Content-Disposition", "inline");
    res.setHeader("Cache-Control", "no-cache");
    res.send(buffer);
  }),
);

studentsRouter.delete(
  "/me/photo",
  asyncHandler(async (req, res) => {
    const profile = await studentsService.removePhoto(req.studentId);
    res.json({ data: profile });
  }),
);
