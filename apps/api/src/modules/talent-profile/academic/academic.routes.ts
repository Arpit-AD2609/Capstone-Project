import { Router } from "express";
import { upsertPriorEducationSchema, upsertSemesterRecordSchema } from "@placivo/validation-schemas";
import { asyncHandler } from "../../../shared/middleware/error.middleware";
import { validateBody } from "../../../shared/middleware/validate.middleware";
import { academicService } from "./academic.service";

export const academicRouter = Router();

academicRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const history = await academicService.getAcademicHistory(req.studentId);
    res.json({ data: history });
  }),
);

academicRouter.put(
  "/semesters",
  validateBody(upsertSemesterRecordSchema),
  asyncHandler(async (req, res) => {
    const record = await academicService.upsertSemester(req.studentId, req.body);
    res.status(200).json({ data: record });
  }),
);

academicRouter.delete(
  "/semesters/:id",
  asyncHandler(async (req, res) => {
    await academicService.deleteSemester(req.studentId, req.params.id);
    res.status(204).send();
  }),
);

academicRouter.put(
  "/prior-education",
  validateBody(upsertPriorEducationSchema),
  asyncHandler(async (req, res) => {
    const record = await academicService.upsertPriorEducation(req.studentId, req.body);
    res.status(200).json({ data: record });
  }),
);

academicRouter.delete(
  "/prior-education/:id",
  asyncHandler(async (req, res) => {
    await academicService.deletePriorEducation(req.studentId, req.params.id);
    res.status(204).send();
  }),
);
