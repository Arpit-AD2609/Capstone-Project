import { Router } from "express";
import { asyncHandler } from "../../../shared/middleware/error.middleware";
import { completenessService } from "./completeness.service";

export const completenessRouter = Router();

completenessRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json({ data: await completenessService.compute(req.studentId) });
  }),
);
