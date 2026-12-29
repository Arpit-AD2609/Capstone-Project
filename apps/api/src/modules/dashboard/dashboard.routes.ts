import { Router } from "express";
import { asyncHandler } from "../../shared/middleware/error.middleware";
import { dashboardService } from "./dashboard.service";

export const dashboardRouter = Router();

dashboardRouter.get(
  "/summary",
  asyncHandler(async (req, res) => {
    res.json({ data: await dashboardService.getSummary(req.studentId) });
  }),
);
