import type { NextFunction, Request, Response } from "express";
import { isAppError } from "@placivo/error-definitions";

// Central error handler — FOUND-007. Every route's thrown/rejected error
// lands here through Express's error-handling pipeline (next(err) or an
// async wrapper). Response shape is consistent repo-wide; stack traces never
// leak outside development.
export function errorMiddleware(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (isAppError(err)) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    });
    return;
  }

  const message = err instanceof Error ? err.message : "Unexpected error";
  // eslint-disable-next-line no-console
  console.error("[unhandled]", err);

  res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: process.env.NODE_ENV === "development" ? message : "Something went wrong",
    },
  });
}

// Wraps an async route handler so a rejected promise reaches errorMiddleware
// instead of crashing the process — every module's routes use this instead
// of a repeated try/catch.
export function asyncHandler<T extends (req: Request, res: Response, next: NextFunction) => Promise<unknown>>(
  fn: T,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}
