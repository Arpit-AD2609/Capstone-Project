import type { NextFunction, Request, Response } from "express";
import { prisma } from "../database/client";
import { config } from "../config";

/**
 * TEMPORARY stand-in for real authentication (AUTH-001..013, not built yet).
 *
 * Per the current development decision: assume the student is already
 * authenticated. This middleware attaches `req.studentId` from a single
 * seeded demo Student (see prisma/seed.ts), exactly the way a real JWT-auth
 * middleware would attach it from a verified token's claims — so every
 * downstream module reads `req.studentId` the same way regardless of which
 * middleware set it, and swapping this file for AUTH-009's real
 * `requireSelfOrAdmin` guard later is a one-file change.
 *
 * This must never be used as a model for production auth: it does not
 * verify any credential. It exists solely to unblock Student
 * Profile/Dashboard work while Authentication is a separate, later module.
 */
let cachedDemoStudentId: string | null = null;

export async function mockAuthMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    if (!cachedDemoStudentId) {
      const student = await prisma.student.findUnique({
        where: { email: config.mockStudentEmail },
        select: { id: true },
      });

      if (!student) {
        res.status(500).json({
          error: {
            code: "MOCK_STUDENT_MISSING",
            message:
              "No demo student found. Run `pnpm db:seed` from the repository root (or `pnpm prisma:seed` inside apps/api) before using the API without real authentication.",
          },
        });
        return;
      }

      cachedDemoStudentId = student.id;
    }

    req.studentId = cachedDemoStudentId;
    next();
  } catch (error) {
    next(error);
  }
}
