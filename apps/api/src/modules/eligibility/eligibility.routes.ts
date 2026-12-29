import { Router } from "express";
import { asyncHandler } from "../../shared/middleware/error.middleware";
import { eligibilityService } from "./eligibility.service";

export const eligibilityRouter = Router();

// Student-scoped read, not behind mockAdminMiddleware — relies on the
// already-global mockAuthMiddleware's req.studentId, same as /profile/* and
// /dashboard. Matches PROJECT_SPECIFICATION.md §9's "/jobs — T&P-Admin
// write; student read of published jobs" (this is the student-read half,
// enriched with this student's own eligibility + skill gap per job).
eligibilityRouter.get(
  "/jobs",
  asyncHandler(async (req, res) => {
    res.json({ data: await eligibilityService.listJobsForStudent(req.studentId) });
  }),
);
