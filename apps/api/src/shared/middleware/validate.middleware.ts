import type { NextFunction, Request, Response } from "express";
import type { ZodSchema } from "zod";
import { ValidationError } from "@placivo/error-definitions";

// Wraps Zod schema validation for a route body — FOUND-007 / PROFILE-003
// pattern, reused by every module instead of ad hoc per-route checks.
export function validateBody(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      next(new ValidationError("Validation failed", result.error.flatten()));
      return;
    }
    req.body = result.data;
    next();
  };
}
